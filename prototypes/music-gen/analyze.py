import sys, numpy as np, soundfile as sf, pyloudnorm as pyln
import matplotlib; matplotlib.use('Agg'); import matplotlib.pyplot as plt
from scipy.signal import spectrogram
x, sr = sf.read(sys.argv[1]); m = x.mean(1)
print('len %.1fs  LUFS %.1f  peak %.2f dBFS  side/mid %.2f' % (len(m)/sr, pyln.Meter(sr).integrated_loudness(x), 20*np.log10(np.abs(x).max()), np.std(x[:,0]-x[:,1])/np.std(x[:,0]+x[:,1])))
# 频段能量
X = np.abs(np.fft.rfft(m))**2; f = np.fft.rfftfreq(len(m), 1/sr)
bands=[(20,60),(60,150),(150,400),(400,1000),(1000,2500),(2500,6000),(6000,12000),(12000,20000)]
tot=X.sum(); print(' '.join('%d-%d:%.1fdB'%(a,b,10*np.log10(X[(f>=a)&(f<b)].sum()/tot)) for a,b in bands))
fig,ax=plt.subplots(2,1,figsize=(16,7))
fq,t,S=spectrogram(m,sr,nperseg=4096,noverlap=3072)
ax[0].pcolormesh(t,fq,10*np.log10(S+1e-12),vmin=-110,vmax=-30,shading='auto'); ax[0].set_yscale('symlog',linthresh=200); ax[0].set_ylim(30,18000)
ax[1].plot(np.arange(len(m))/sr, x[:,0], lw=0.3); ax[1].set_xlim(0,len(m)/sr)
plt.tight_layout(); plt.savefig(sys.argv[2], dpi=70)
