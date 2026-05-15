# Local Upscale AI

This folder keeps the satellite-tile upscaling pipeline separate from the map UI.

Current setup:
- lightweight local NN path first
- default model: `fsrcnn_x2`
- runtime: Python service on `127.0.0.1:4183`
- cache-aware outputs
- safe fallback: bicubic upscale if the NN model is not ready yet
- optional OpenCV DNN backend when you install `opencv-contrib-python-headless`

Why this shape:
- `FSRCNN x2` is much lighter than full Real-ESRGAN
- easier to run locally for tile-sized images
- good first step for created-map area enhancement

## Files

- `config.json`
  - AI service config and model registry
- `upscale_service.py`
  - local HTTP service for image upscaling
- `start_ai.py`
  - launcher entrypoint
- `fetch_models.py`
  - downloads supported lightweight model files into `models/`
- `requirements.txt`
  - Python dependencies

## Install

```bash
cd /home/shado/Documents/framework/STreamUS/Scaffold-test/ai
python3 -m venv .venv
. .venv/bin/activate
pip install -r requirements.txt
python3 fetch_models.py
./start_ai.py
```

Optional NN backend:

```bash
. .venv/bin/activate
pip install opencv-contrib-python-headless
```

Without that extra package:
- service still runs
- health endpoint works
- upscale requests fall back to bicubic

With that extra package:
- `fsrcnn_x2` and `espcn_x2` can run through OpenCV `dnn_superres`

## Endpoints

### Health

```bash
curl http://127.0.0.1:4183/health
```

### Upscale

```bash
curl -X POST http://127.0.0.1:4183/api/upscale \
  -H 'Content-Type: application/json' \
  -d '{
    "input_path": "/absolute/path/to/tile.jpg",
    "model": "fsrcnn_x2",
    "cache_key": "tile-z19-x123-y456"
  }'
```

## Notes

- This is for visual enhancement only.
- Do not treat generated detail as ground-truth map data.
- Real-ESRGAN can be added later as a heavier backend in the same folder.
