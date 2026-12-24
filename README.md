# Deep Learning Lab

**[Launch the lab](https://haseeb-deep-learning-lab.haseeb-tariq7669.workers.dev/)** · [Staging preview](https://haseeb-deep-learning-lab-staging.haseeb-tariq7669.workers.dev/) · [GitHub profile](https://github.com/HaseebFASTian)

Use the same images to compare four clothing classifiers, draw a digit, or inspect where a captioning model invents details. Each experiment has its own repository with code and measurements.

[![Fashion-MNIST occlusion experiment with paired images, test accuracy and a mask-size chart](assets/preview.png)](https://haseeb-deep-learning-lab.haseeb-tariq7669.workers.dev/)

## Project index

| Python project | What to try | Browser views |
|---|---|---|
| [Fashion-MNIST](https://github.com/HaseebFASTian/aaraiz-final-project/tree/main/toolkit) | See what happens when part of a shoe is hidden | [Live](https://haseeb-deep-learning-lab.haseeb-tariq7669.workers.dev/#fashion) · [Staging](https://haseeb-deep-learning-lab-staging.haseeb-tariq7669.workers.dev/#fashion) |
| [Digit recognition](https://github.com/HaseebFASTian/mnist-mlp-evaluation) | Draw a digit and inspect its class scores | [Live](https://haseeb-deep-learning-lab.haseeb-tariq7669.workers.dev/#digits) · [Staging](https://haseeb-deep-learning-lab-staging.haseeb-tariq7669.workers.dev/#digits) |
| [CIFAR-10 · MLP](https://github.com/HaseebFASTian/cifar10-mlp-search) | Sort 50 trials by validation loss | [Live](https://haseeb-deep-learning-lab.haseeb-tariq7669.workers.dev/#mlp) · [Staging](https://haseeb-deep-learning-lab-staging.haseeb-tariq7669.workers.dev/#mlp) |
| [CIFAR-10 · CNN](https://github.com/HaseebFASTian/cifar10-cnn-width) | Compare three widths and their class errors | [Live](https://haseeb-deep-learning-lab.haseeb-tariq7669.workers.dev/#cnn) · [Staging](https://haseeb-deep-learning-lab-staging.haseeb-tariq7669.workers.dev/#cnn) |
| [IMDB sentiment](https://github.com/HaseebFASTian/imdb-sentiment-rnn) | Compare five recurrent networks | [Live](https://haseeb-deep-learning-lab.haseeb-tariq7669.workers.dev/#sentiment) · [Staging](https://haseeb-deep-learning-lab-staging.haseeb-tariq7669.workers.dev/#sentiment) |
| [COCO captions](https://github.com/HaseebFASTian/coco-image-captioning) | Read three captions for each of four images | [Live](https://haseeb-deep-learning-lab.haseeb-tariq7669.workers.dev/#captions) · [Staging](https://haseeb-deep-learning-lab-staging.haseeb-tariq7669.workers.dev/#captions) |
| [Smart cart](https://github.com/HaseebFASTian/smart-cart-tracking) | Replay a simulated sensor or command failure | [Live](https://haseeb-deep-learning-lab.haseeb-tariq7669.workers.dev/#cart) · [Staging](https://haseeb-deep-learning-lab-staging.haseeb-tariq7669.workers.dev/#cart) |

## What runs in your browser

**Digit recognition** evaluates a trained MLP locally with JavaScript and a 1.6 MB weight file. A drawing is normalized to 28 × 28 pixels, centered by ink mass and scored on your device.

**Clothing, CIFAR-10, sentiment and captioning** use recorded experiments. The clothing panel replays the exact mask positions for ten samples. Its bars cover the entire 10,000-image test set. The CIFAR-10 classifiers use the same split. IMDB uses a pooled 45,000 / 5,000 split. COCO training loss and four qualitative examples answer different questions.

**Smart cart** replays timed controller inputs and requested wheel speeds. The standalone camera tracker lives in the Python repository. This browser view does not access the camera or operate hardware.

## Run and verify

The app uses native ES modules and static files. No build step or API key is needed.

```sh
python -m http.server 8000 --directory docs --bind 127.0.0.1
```

Open [localhost:8000](http://127.0.0.1:8000/). To run the tests with Node.js 22 or later, use a second terminal.

```sh
node --test tests/lab.test.js
```

To reproduce the full browser-model check, run the [MNIST project](https://github.com/HaseebFASTian/mnist-mlp-evaluation) once, then pass its uncompressed IDX directory to the test.

```sh
node tests/check-mnist.js ../mnist-mlp-evaluation/data/MNIST/raw
```

The test scores 10,000 inputs with the same function as the drawing canvas and compares all 100 confusion-matrix entries against PyTorch.

## Releases and sources

The `main` and `staging` branches correspond to separate Cloudflare Workers static deployments. Releases are manual. Deploy only the contents of `docs/`. The code and the checked-in [experiment data](docs/experiments.json) can be inspected together.

- [Original clothing project](https://github.com/HaseebFASTian/aaraiz-final-project) · [Results dashboard](https://aaraiz-final-project.pages.dev/#results)
- [Original language and captioning dashboard](https://github.com/HaseebFASTian/aaraiz-assignment-work-ece-466) · [Results dashboard](https://aaraiz-assignment-work-ece-466.pages.dev/#results)
- [Fashion-MNIST license](docs/fashion-license.txt) · [COCO images and source credits](https://github.com/HaseebFASTian/coco-image-captioning/blob/main/reference/IMAGE_SOURCES.md)

These public adaptations draw on ECE 466 work and a separate team prototype. The source repositories identify the experiment settings and prior work. AI assistance supported coding, tests, documentation and the interface design.
