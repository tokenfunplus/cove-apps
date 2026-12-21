from pathlib import Path
import subprocess,os,socket,time,urllib.request
with socket.socket() as s:
    s.bind(('127.0.0.1',0))
    port=s.getsockname()[1]
server="/Applications/Cove.app/Contents/Resources/inference/llama-server"
model=next((Path.home()/"Library/Application Support/Cove/models").rglob('12bf0fff*.gguf'))
url="http://127.0.0.1:"+str(port)
p=subprocess.Popen([server,"-m",str(model),"--host","127.0.0.1","--port",str(port),"--alias","gemma","--parallel","1","--ctx-size","3072","--threads","4","--no-webui","--temp","0.1","--n-predict","380"],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
try:
    for i in range(120):
        if p.poll() is not None:raise RuntimeError("Local inference stopped")
        try:
            with urllib.request.urlopen(url+"/health",timeout=1) as response:
                if response.status==200:break
        except Exception:time.sleep(.25)
    subprocess.run(["node","tests/models.cjs"],env={**os.environ,"SKIFF_TEST_LOCAL":url+"/v1"},check=True)
finally:
    p.terminate()
    p.wait(timeout=8)
