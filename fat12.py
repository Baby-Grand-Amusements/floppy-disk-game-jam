"""Write one data-only, DOS-compatible FAT12 disk for a single offline HTML game."""
import struct
from hashlib import sha256

SECTOR=512
DATA=33
N=2880
LIMIT=(N-DATA)*SECTOR
def disk(game, team):
    assert 0<len(game)<=LIMIT
    blocks=(len(game)+511)//512
    image=bytearray(N*SECTOR)
    def put(offset,fmt,*args):
        struct.pack_into('<'+fmt,image,offset,*args)
    label=team.upper().encode('ascii').ljust(11)
    assert len(label)==11
    put(0,'3s8sHBHBHHBHHHII',b'\xeb\x3c\x90',b'FLOPPY26',512,1,1,2,224,N,0xf0,9,18,2,0,0)
    put(36,'BBB4s11s8s',0,0,0x29,sha256(game).digest()[:4],label,b'FAT12   ')
    put(62,'4s',b'\xcd\x18\xeb\xfc')
    put(510,'H',0xaa55)
    # Each pair of 12-bit entries occupies three bytes. Follow one contiguous chain.
    fat=[0xff0,0xfff]+list(range(3,blocks+2))+[0xfff,0]
    for start in (1,10):
        for i in range(0,len(fat)-1,2):
            a,b=fat[i:i+2]
            put(start*512+i//2*3,'BBB',a&255,(a>>8)|((b&15)<<4),b>>4)
    date=((2026-1980)<<9)|(12<<5)|27
    for idx,(name,flags,cluster,size) in enumerate([(label,8,0,0),(b'GAME    HTM',32,2,len(game))]):
        put(19*512+idx*32,'11sBBBHHHHHHHI',name,flags,0,0,0,date,date,0,0,date,cluster,size)
    base=DATA*SECTOR
    image[base:base+len(game)]=game
    return image

def readback(buf):
    assert len(buf)==1474560 and buf[510:512]==b'\x55\xaa'
    assert buf[512:5120]==buf[5120:9728]
    off=19*512+32
    assert buf[off:off+11]==b'GAME    HTM'
    first,size=struct.unpack_from('<HI',buf,off+26)
    data=bytearray()
    seen=set()
    while first<0xff8:
        assert 2<=first<=2848 and first not in seen
        seen.add(first)
        start=512*(31+first)
        data+=buf[start:start+512]
        x=struct.unpack_from('<H',buf,512+first*3//2)[0]
        first=(x>>4 if first%2 else x)&0xfff
    assert len(data)-512<size<=len(data)
    return data[:size]
if __name__=='__main__':
    for size in (1,512,513,32768,139200,1457663,1457664):
        b=(b'<html>'*250000)[:size]
        d=disk(b,'EXAMPLE')
        assert readback(d)==b
    print('round-trip passed',LIMIT)
