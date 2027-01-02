# Cuts single chess moves out of recordings from Freesound and writes sounds.flac, with the table TAKES for sound.js.
# Usage: python3 tools/sound/make.py <folder with the previews, named 546119.mp3 and so on>. Needs numpy and ffmpeg.
import subprocess,sys,numpy as np
R=22050
# name: recording, how long each piece is, where they start (seconds)
CUT={'soft':('733927',.24,[24.41,30.13,35.68,38.44,40.95]),'click':('546119',.11,[0]),'take':('546120',.236,[0]),'takes':('629182',.32,[5.12,9.93]),
 'wood':('366065',.2,[2.57,8.12,12.20,14.48,18.72]),'clear':('629182',.2,[2.56,3.72,6.61,8.38]),
 'deep':('629181',.22,[2.31,4.79]),'king':('646781',.27,[.05]),'start':('546121',.61,[0])}
out=[np.zeros(R//50)];at=R//50;table={}
for k,(f,d,l) in CUT.items():
  a=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f'{sys.argv[1]}/{f}.mp3','-ac','1','-ar',str(R),'-f','f32le','-'],capture_output=True,check=True).stdout,np.float32)
  for t in l:
    s=max(0,int((t-.005)*R));x=a[s:s+int((d+.005)*R)].astype(float);x-=x.mean()
    m=min(len(x)//3,int(.06*R));x[-m:]*=np.linspace(1,0,m)**2;i=R//400;x[:i]*=np.linspace(0,1,i)
    x*=.8/np.abs(x).max();w=R//20;x*=min(1,.2/np.sqrt(np.convolve(x*x,np.ones(w)/w,'same').max())) # about equally loud
    table.setdefault('take' if k=='takes' else k,[]).append([round(at/R,3),round(len(x)/R,3)]);gap=np.zeros(R//50);out+=[x,gap];at+=len(x)+len(gap)
subprocess.run(['ffmpeg','-v','error','-y','-f','s16le','-ar',str(R),'-ac','1','-i','-','-fflags','+bitexact','-flags:a','+bitexact','-compression_level','12','sounds.flac'],input=(np.concatenate(out)*32767).astype('<i2').tobytes(),check=True)
print(str(table).replace(' ',''))
