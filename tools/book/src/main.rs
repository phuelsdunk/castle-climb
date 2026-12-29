// Counts the moves in PGN files, merged by position: count PLIES LEAST a.pgn.zst b.pgn.zst ... > edges.tsv
// One line per move that was played in at least LEAST games: position, move, next position, games. A position is its Polyglot number.
use shakmaty::{san::San, zobrist::{Zobrist64, ZobristHash}, CastlingMode, Chess, EnPassantMode, Position};
use std::{collections::HashSet, io::{BufRead, BufReader, Write}, sync::{atomic::{AtomicUsize, Ordering}, Mutex}};

type Edge = (u64, [u8; 5], u64);
fn key(p: &Chess) -> u64 { p.zobrist_hash::<Zobrist64>(EnPassantMode::PseudoLegal).0 }

// the first moves of a game, without comments, variations, move numbers and signs
fn moves(text: &str, plies: usize, mut f: impl FnMut(&str) -> bool) {
    let (mut deep, mut n, b) = (0, 0, text.as_bytes());
    let mut i = 0;
    while i < b.len() && n < plies {
        match b[i] {
            b'{' => { while i < b.len() && b[i] != b'}' { i += 1 } i += 1 }
            b'(' => { deep += 1; i += 1 }
            b')' => { deep -= 1; i += 1 }
            c if c.is_ascii_whitespace() => i += 1,
            _ => {
                let s = i;
                while i < b.len() && !b[i].is_ascii_whitespace() && !b"{()".contains(&b[i]) { i += 1 }
                let mut w = &text[s..i];
                if deep > 0 || w.starts_with('$') { continue }
                if w.as_bytes()[0].is_ascii_digit() && !w.starts_with("0-0") { w = w.trim_start_matches(|c: char| c.is_ascii_digit() || c == '.') } // 1.e4
                let w = w.trim_end_matches(['!', '?']);
                if w.is_empty() { continue }
                if !f(w) { return }
                n += 1;
            }
        }
    }
}

fn game(text: &str, plies: usize, out: &mut Vec<Edge>) -> bool {
    let (mut p, mut seen, mut any) = (Chess::default(), HashSet::new(), false);
    moves(text, plies, |w| {
        let Ok(san) = w.parse::<San>() else { return false };
        let Ok(m) = san.to_move(&p) else { return false };
        let a = key(&p);
        let mut u = [0; 5];
        let s = m.to_uci(CastlingMode::Standard).to_string();
        u[..s.len()].copy_from_slice(s.as_bytes());
        p.play_unchecked(&m);
        if seen.insert((a, u)) { out.push((a, u, key(&p))) } // a repeated move counts once
        any = true;
        true
    });
    any
}

fn main() {
    let a: Vec<String> = std::env::args().collect();
    let (plies, least, files) = (a[1].parse::<usize>().unwrap(), a[2].parse::<usize>().unwrap(), &a[3..]);
    let (next, all, games) = (AtomicUsize::new(0), Mutex::new(Vec::<Edge>::new()), AtomicUsize::new(0));
    std::thread::scope(|s| for _ in 0..4 { s.spawn(|| loop {
        let Some(f) = files.get(next.fetch_add(1, Ordering::SeqCst)) else { break };
        let r = BufReader::new(zstd::Decoder::new(std::fs::File::open(f).unwrap()).unwrap());
        let (mut o, mut text, mut skip, mut n) = (vec![], String::new(), false, 0);
        for l in r.split(b'\n') {
            let l = String::from_utf8_lossy(&l.unwrap()).into_owned();
            if l.starts_with('[') {
                if !text.is_empty() { if !skip && game(&text, plies, &mut o) { n += 1 } text.clear(); skip = false }
                if l.starts_with("[FEN ") || l.starts_with("[Variant ") && !l.contains("\"Standard\"") { skip = true }
            } else if !l.trim().is_empty() { text.push_str(&l); text.push(' ') }
        }
        if !text.is_empty() && !skip && game(&text, plies, &mut o) { n += 1 }
        games.fetch_add(n, Ordering::SeqCst);
        all.lock().unwrap().append(&mut o);
    }); });
    let mut v = all.into_inner().unwrap();
    v.sort_unstable();
    let mut w = std::io::BufWriter::new(std::io::stdout());
    for g in v.chunk_by(|a, b| a == b).filter(|g| g.len() >= least) {
        writeln!(w, "{:016x}\t{}\t{:016x}\t{}", g[0].0, std::str::from_utf8(&g[0].1).unwrap().trim_end_matches('\0'), g[0].2, g.len()).unwrap()
    }
    eprintln!("{} games, {} moves", games.into_inner(), v.len());
}
