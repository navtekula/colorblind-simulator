# Color Blindness Simulator

A small, client-side web app for previewing how an image may appear under several forms of color vision deficiency. Upload an image and compare the original with its simulated version using the reveal slider.

## Features

- Load an image using the file picker or drag and drop.
- Compare the original image on the left with the simulation on the right using the slider.
- Choose normal vision, protanopia, deuteranopia, tritanopia, or achromatopsia.
- Clear the current image and start again.
- Process images locally in the browser; no upload to a server is required.

## Run locally

No build tools or package installation are required.

1. Clone or download this repository.
2. Open `index.html` in a modern web browser.
3. Select an image or drag one into the upload area.

## Usage

1. Upload an image.
2. Choose a simulation from **Select Color Blindness Type**.
3. Move the comparison slider to reveal more of either side. The original is on the left; the selected simulation is on the right.
4. Use the **×** button to clear the image.

The simulator supports common browser image formats accepted by the file picker. Results are intended as an approximation for demonstration and accessibility awareness, not as a clinical or diagnostic tool.

## How it works

Image pixels are processed in the browser using an HTML canvas. Protanopia, deuteranopia, and tritanopia use the HCIRN simulation algorithm by Matthew Wickline / HCIRN. Achromatopsia uses the Rec. 601 luminance formula (`0.299 R + 0.587 G + 0.114 B`).

## Credits and usage note

The HCIRN algorithm is credited to Matthew Wickline and the Human-Computer Interaction Resource Network (HCIRN). The source code states that it is used with permission for **non-commercial use**. Review the applicable permission terms before using or distributing the algorithm for other purposes.

Developed by Navdeep Tekula.
