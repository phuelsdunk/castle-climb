# Cuts the notes of the band out of recordings of real instruments: band/<instrument>.mp3, and the table NOTES for music.js.
# Usage: python3 tools/music/make.py <folder with the three collections, see README.md>. Needs numpy and ffmpeg with LAME.
import glob,os,re,subprocess,sys,tempfile,wave,numpy as np
R=44100;SRC=sys.argv[1];V='vcsl/';O='vsco-2-ce/'
EDGE=V+'Aerophones/Edge-blown Aerophones/';STR=V+'Chordophones/';DRUM=V+'Membranophones/Struck Membranophones/Frame Drum/'
HARP=STR+'Composite Chordophones/Folk Harp/*_v2_*'
# The names of the violin and the guitar call the middle C C4, all others C3.
# instrument: seconds of a note, lowest and highest note, the recordings in order of choice
CUT={'harp':(3,45,87,[HARP]),
 'psaltery':(2.6,45,78,[STR+'Zithers/Psaltery, Bowed and Plucked/Pluck/*',HARP]), # a small one, played an octave lower like a bigger one. Its lowest strings are those of the harp
 'lute':(2.6,40,84,['tonejs-instruments/samples/guitar-nylon/*.wav']),
 'citole':(2.4,46,82,[STR+'Composite Chordophones/Strumstick/Finger/*_vl2_*']),
 'recorder':(2,52,84,[EDGE+'Baroque Alto Recorder/Sustain/*',EDGE+'Baroque Soprano Recorder/Sustain/*',EDGE+'Baroque Tenor Recorder/Sustain/*']),
 'flute':(2,56,92,[O+'Woodwinds/Flute/susNV/*_v1_*']),
 'vielle':(2.3,55,79,[O+'Strings/Solo Violin/Arco Vib/*_p.wav']),
 'shawm':(1.8,60,78,[O+'Woodwinds/Oboe/Sus/*_v3_*']),
 'horn':(1.8,48,68,[O+'Brass/F Horn/sus/*_v2_*']),
 'gurdy':(2.1,58,74,[STR+'Zithers/Psaltery, Bowed and Plucked/LongBow/*']),
 'drone':(5,43,61,[EDGE+"Renaissance Organ/8'/*"])}
# the drums: 38 in the middle, 50 at the edge, 80 the jingles
HIT={38:DRUM+'HDrumL_Hand_rr1_Sum.wav',50:DRUM+'HDrumS_Hand_v1_rr1_Sum.wav',80:V+'Idiophones/Struck Idiophones/Tambourine 1/Tamb1_Hit_v1_rr1_Mid.wav'}
BLOWN={'recorder','flute','vielle','shawm','horn','gurdy','drone'}
def load(f):return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar',str(R),'-f','f32le','-'],capture_output=True,check=True).stdout,np.float32).astype(float)
def onset(x,part):
  w=R//500;e=np.sqrt(np.convolve(x*x,np.ones(w)/w,'same'));return max(0,int(np.argmax(e>part*e[:4*R].max())))
# the note in the name and the one it really is, a few cents beside it, from the peak of the autocorrelation
def pitch(x,name,up):
  m=re.search(r'(?:^|_)([A-G])([#s]?)(\d)(?:_|$)',name);p='C D EF G A B'.index(m[1])+bool(m[2])+12*int(m[3])+12+up
  s=x[onset(x,.1)+R//10:][:R//2];n=2**18;c=np.fft.irfft(np.abs(np.fft.rfft(s*np.hanning(len(s)),n))**2)
  t=R/(440*2**((p-69)/12));l=np.arange(int(t/1.03),int(t*1.03)+2);k=l[np.argmax(c[l])];a,b,d=c[k-1:k+2];return p,69+12*np.log2(R/(k+(a-d)/(2*(a-2*b+d)))/440)
def loud(x,m): # every tone about equally loud, a pluck doesn't stick out
  m=min(len(x),int(m*R));x=x*.16/np.sqrt((x[:m]**2).mean());return .6*np.tanh(x/.6)
def cut(x,sec,blown,shift=0,part=.04):
  x=x-x.mean();x=x[max(0,onset(x,.35 if blown else part)-int(.004*R)):]
  if shift:t=np.arange(0,min(len(x)-1,sec*R*2**(shift/12)),2**(shift/12));x=np.interp(t,np.arange(len(x)),x)
  x=x[:int(sec*R)].copy();i=R//60 if blown else R//300;x[:i]*=np.linspace(0,1,i);f=min(len(x)//3,int((.05 if blown else .4)*R));x[-f:]*=np.linspace(1,0,f)**2;return loud(x,sec if blown else .6)
os.makedirs('band',exist_ok=True);table={}
def write(name,notes):
  # a click at the start says where the file begins: some browsers put a short silence before an MP3
  out=[np.zeros(R//50),.9*np.sin(np.arange(R//1000)*2*np.pi*2000/R),np.zeros(R*3//20)];at=sum(map(len,out));zero=R//50;table[name]=[]
  for p,x in notes:table[name].append([p,round((at-zero)/R,3),round(len(x)/R,2)]);out+=[x,np.zeros(R//20)];at+=len(x)+R//20
  with tempfile.NamedTemporaryFile(suffix='.wav') as t:
    with wave.open(t.name,'wb') as w:w.setparams((1,2,R,0,'NONE',''));w.writeframes((np.concatenate(out).clip(-1,1)*32767).astype('<i2').tobytes())
    subprocess.run(['ffmpeg','-v','error','-y','-i',t.name,'-map_metadata','-1','-c:a','libmp3lame','-b:a','64k',f'band/{name}.mp3'],check=True)
for name,(sec,lo,hi,where) in CUT.items():
  have=[]
  for k,g in enumerate(where):
    for f in sorted(glob.glob(f'{SRC}/{g}')):
      x=load(f);p,q=pitch(x,os.path.basename(f)[:-4],0 if 'nylon' in f or 'Violin' in f else 12);p-=12*('Psaltery' in f);have.append((p,q,k,f,x))
  n=round((hi-lo)/4);notes=[]
  for i in range(n+1):
    want=lo+(hi-lo)*i/n;p,q,k,f,x=min(have,key=lambda h:(max(0,abs(h[0]-want)-3)+h[2]*.6+abs(h[0]-want)*.3))
    if any(p==a for a,_ in notes):continue
    y=cut(x,sec,name in BLOWN,p-q);notes.append((p,y));print(name,p,f'{(q-p+6)%12*100-600:+.0f} cents',f'{len(y)/R:.1f} s',os.path.basename(f))
  write(name,notes)
write('drum',[(p,cut(load(f'{SRC}/{f}'),.6,False,0,.25)) for p,f in HIT.items()])
print('NOTES='+str(table).replace(' ','').replace("'",''))
