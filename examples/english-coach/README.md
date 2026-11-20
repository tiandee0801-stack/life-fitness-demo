# AI Coach English consultation

This example contains the consultation policy, generation and citation checks, versioned sources, and five synthetic cases from the 2026 reconstruction. It supports offline regression and optional real inference on an Apple Silicon Mac.

## Offline regression

From this directory, run with Python 3.11 or later. The nine checks require only the Python standard library. They use a model substitute for successful answers and validate role dispatch, clarifying questions, symptom routing, source eligibility and required citations.

```sh
python3 -m unittest discover -s tests -p 'test_*.py'
```

## Real local-model rerun

The tested environment used macOS arm64, Python 3.11.17, MLX 0.32.4 and MLX-LM 0.32.2. Create a virtual environment and install the runtime. The model download requires network access, and inference runs locally once the files are present.

```sh
python3 -m venv .venv
. .venv/bin/activate
python -m pip install -r requirements-real.txt
hf download mlx-community/Qwen3-4B-Instruct-2507-4bit \
  --local-dir models/Qwen3-4B-Instruct-2507-4bit
python tests/test_english_consultation.py --real
```

If you already have a copy of the weights, set `LIFE_COACH_MODEL_PATH` to that model directory before running the last command. The loader expects `model.safetensors` and the accompanying model and tokenizer configuration. Keep weights and the virtual environment in your local checkout.

The runner prints five synthetic consultation results as JSON lines. The movement-education answer requires `mayo-curl-en-v1`, and the general strength-training answer requires `nhs-strength-en-v1`. Both use local Qwen inference. Clarifying the movement, pausing guidance after a reported symptom, and returning a limited response without an eligible source use deterministic rules. The full PWA run additionally checks storage and API readback. This standalone runner exercises the consultation service directly.

## Sources

The knowledge file contains adapted summaries and source links. Each English entry has an explicit version. Consult the original [Mayo Clinic biceps curl resource](https://www.mayoclinic.org/healthy-lifestyle/fitness/multimedia/biceps-curl/vid-20084675) and [NHS strength and flexibility resource](https://www.nhs.uk/live-well/exercise/how-to-improve-strength-flexibility/) for the two replayed example answers.

The separately distributed 4-bit Qwen weights follow their upstream Apache 2.0 license. [MLX model card](https://huggingface.co/mlx-community/Qwen3-4B-Instruct-2507-4bit) · [Upstream license](https://huggingface.co/Qwen/Qwen3-4B-Instruct-2507/blob/main/LICENSE)
