Performing Streamed Install
Success

Page status (open): {"href":"https://bastion797.github.io/index.html","ver":"15.63","lang":"en-US","lsapk":true,"online":true,"keys":3,"web":"err TypeError: Capacitor.Plugins.LSWeb.status is not a function"}
JS check snore-101.wav: {"score":0.95703125,"snore":true} 376ms
JS night start: {"ok":true,"mic":true,"exact":false,"fsi":true}
JS night status: {"on":true,"ringing":false,"fsi":true,"alarm":0,"start":1798880283499}
<?xml version='1.0' encoding='utf-8' standalone='yes' ?>
<map>
    <long name="start" value="1798880283499" />
    <long name="alarm" value="0" />
    <boolean name="on" value="true" />
</map>

JS night result (woke must be 0): {"saved":{"d":"2027-01-02","woke":0,"start":1798880283499,"end":1798880308597},"today":"2027-01-02"}
5437

01-02 08:58:16.258  5996  6397 I ChimeraConfigurator: Detected pending changes for urgent request: [vision.ocr]. Pending module sets: container:2318189190800+mlkit.ocr.common,tflite_dynamite:2640104055100800+tflite_dynamite,vision_ocr:2316024025100000+vision.ocr
01-02 08:58:16.266  5996  6397 I GmsDebugLogger: [30] [VisionOcrDynamite.integ:231602402100000],[TfliteDynamiteDynamite.integ:264010405100800],[MlkitOcrCommon.optional:231818100800]
01-02 08:58:16.782  5996  6102 I ChimeraConfigurator: Detected pending changes for urgent request: [vision.ocr]. Pending module sets: container:2318189190800+mlkit.ocr.common,tflite_dynamite:2640104055100800+tflite_dynamite,vision_ocr:2316024025100000+vision.ocr
01-02 08:58:16.792  5996  6102 I GmsDebugLogger: [30] [VisionOcrDynamite.integ:231602402100000],[TfliteDynamiteDynamite.integ:264010405100800],[MlkitOcrCommon.optional:231818100800]
01-02 08:58:26.822  5996  6424 I ChimeraConfigurator: Detected pending changes for urgent request: [vision.ocr]. Pending module sets: container:2318189190800+mlkit.ocr.common,tflite_dynamite:2640104055100800+tflite_dynamite,vision_ocr:2316024025100000+vision.ocr
01-02 08:58:26.833  5996  6424 I GmsDebugLogger: [30] [VisionOcrDynamite.integ:231602402100000],[TfliteDynamiteDynamite.integ:264010405100800],[MlkitOcrCommon.optional:231818100800]

(no page picture: Connection timed out)
**CRASH/ANR after snore**
```
2077443:userdebug/dev-keys'
01-02 08:58:32.814  6452  6452 F DEBUG   : Revision: '0'
01-02 08:58:32.814  6452  6452 F DEBUG   : ABI: 'x86_64'
01-02 08:58:32.814  6452  6452 F DEBUG   : Timestamp: 2027-01-02 08:58:32.788675290+0000
01-02 08:58:32.814  6452  6452 F DEBUG   : Process uptime: 2s
01-02 08:58:32.814  6452  6452 F DEBUG   : Cmdline: grep -iE FATAL|AndroidRuntime|NightService|tflite
01-02 08:58:32.814  6452  6452 F DEBUG   : pid: 6447, tid: 6447, name: grep  >>> grep <<<
01-02 08:58:32.814  6452  6452 F DEBUG   : uid: 0
01-02 08:58:32.814  6452  6452 F DEBUG   : signal 11 (SIGSEGV), code 2 (SEGV_ACCERR), fault addr 0x00007f2c38407008
01-02 08:58:32.814  6452  6452 F DEBUG   :     rax 000000001ffffff8  rbx 00007f2bc840ac10  rcx 00007f2c18407010  rdx 00007f2cb92fa87d
01-02 08:58:32.814  6452  6452 F DEBUG   :     r8  00000000ffffffc2  r9  00007f2c3840deb0  r10 00000000ffffffc2  r11 000000000000ffc2
01-02 08:58:32.814  6452  6452 F DEBUG   :     r12 0000000000000002  r13 00007f2af84046d0  r14 00007f2cb927e08c  r15 000000000000002e
01-02 08:58:32.814  6452  6452 F DEBUG   :     rdi 000000000000ffc0  rsi 00000000ffffffc2
01-02 08:58:32.814  6452  6452 F DEBUG   :     rbp 0000000000000002  rsp 00007fff5fe3d910  rip 00007f2cb92fa8e2
01-02 08:58:32.814  6452  6452 F DEBUG   : 10 total frames
01-02 08:58:32.814  6452  6452 F DEBUG   : backtrace:
01-02 08:58:32.814  6452  6452 F DEBUG   :       #00 pc 00000000000a38e2  /apex/com.android.runtime/lib64/bionic/libc.so (mstep+754) (BuildId: fa337969c798946280caa45e2d71a2e7)
01-02 08:58:32.814  6452  6452 F DEBUG   :       #01 pc 00000000000a2a40  /apex/com.android.runtime/lib64/bionic/libc.so (mwalk+1344) (BuildId: fa337969c798946280caa45e2d71a2e7)
01-02 08:58:32.814  6452  6452 F DEBUG   :       #02 pc 00000000000a1d76  /apex/com.android.runtime/lib64/bionic/libc.so (regexec+2806) (BuildId: fa337969c798946280caa45e2d71a2e7)
01-02 08:58:32.814  6452  6452 F DEBUG   :       #03 pc 0000000000036068  /system/bin/toybox (regexec0+61) (BuildId: 89e7895a5eb9f7e37a6eae8422392fc3)
01-02 08:58:32.814  6452  6452 F DEBUG   :       #04 pc 0000000000049be8  /system/bin/toybox (do_grep+930) (BuildId: 89e7895a5eb9f7e37a6eae8422392fc3)
01-02 08:58:32.814  6452  6452 F DEBUG   :       #05 pc 000000000004977e  /system/bin/toybox (grep_main+1432) (BuildId: 89e7895a5eb9f7e37a6eae8422392fc3)
01-02 08:58:32.814  6452  6452 F DEBUG   :       #06 pc 000000000003a3e6  /system/bin/toybox (toy_exec_which+60) (BuildId: 89e7895a5eb9f7e37a6eae8422392fc3)
01-02 08:58:32.814  6452  6452 F DEBUG   :       #07 pc 0000000000039ce9  /system/bin/toybox (toybox_main+122) (BuildId: 89e7895a5eb9f7e37a6eae8422392fc3)
01-02 08:58:32.814  6452  6452 F DEBUG   :       #08 pc 000000000003a44a  /system/bin/toybox (main+94) (BuildId: 89e7895a5eb9f7e37a6eae8422392fc3)
01-02 08:58:32.814  6452  6452 F DEBUG   :       #09 pc 00000000000529ef  /apex/com.android.runtime/lib64/bionic/libc.so (__libc_init+95) (BuildId: fa337969c798946280caa45e2d71a2e7)


```