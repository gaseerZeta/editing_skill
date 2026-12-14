import wave, sys, numpy as np
def load(p):
    w=wave.open(p); x=np.frombuffer(w.readframes(w.getnframes()),'<i2').astype(float)/32768
    return x.reshape(-1,w.getnchannels()).mean(1), w.getframerate()
d=sys.argv[1].rstrip('/\\')+'/'  # usage: sfx_stats.py <audio_dir> name1 name2 ...
print('name          len   t-20dB t-40dB  centroid  <100Hz%  100-300%  buzz(30-200Hz AM)')
for n in sys.argv[2:]:
    x,sr=load(d+n+'.wav'); h=int(0.004*sr); m=len(x)//h
    e=np.sqrt((x[:m*h].reshape(m,h)**2).mean(1))+1e-9; db=20*np.log10(e/e.max()); pk=e.argmax()
    def tt(th):
        i=np.where(db[pk:]>th)[0]; return (i[-1]+1)*0.004 if len(i) else 0
    X=np.abs(np.fft.rfft(x))**2; f=np.fft.rfftfreq(len(x),1/sr); tot=X.sum()
    cen=(X*f).sum()/tot
    # flutter: envelope (1 ms rms) modulation energy 30-200 Hz relative to DC, while sound is loud
    h2=int(0.001*sr); m2=len(x)//h2; e2=np.sqrt((x[:m2*h2].reshape(m2,h2)**2).mean(1)); a=np.where(e2>e2.max()*0.1)[0]
    seg=e2[a[0]:a[-1]+1]; seg=seg/seg.mean()-1; S=np.abs(np.fft.rfft(seg*np.hanning(len(seg)))); fq=np.fft.rfftfreq(len(seg),0.001)
    buzz=S[(fq>=30)&(fq<=200)].max()/len(seg)*4 if len(seg)>40 else 0
    print(f'{n:12s} {len(x)/sr:5.2f}  {tt(-20):5.2f}  {tt(-40):5.2f}  {cen:7.0f}   {100*X[f<100].sum()/tot:5.1f}    {100*X[(f>=100)&(f<300)].sum()/tot:5.1f}     {buzz:5.2f}')
