# Music Sheet Generator

A web-based tool for creating custom music box pattern sheets and exporting them as 3D-printable STL files.

## Features

- **Pattern Editor**: Interactive grid to compose melodies. Supports 15 notes (C to C) with a 4-column-per-unit subdivision for precise timing.
- **3D Visualization**: Real-time 3D preview of the generated music sheet with accurate hole placement using Three.js.
- **STL Export**: Download your composed pattern as a `.stl` file ready for 3D printing.
- **Responsive Design**: Works on various screen sizes with a clean, dark-themed UI.

## How to Use

1.  **Compose**: Click the circular notes in the "Pattern Editor" tab to toggle holes on/off.
2.  **Adjust Length**: Use the "Length" input to define the duration of your music sheet.
3.  **Preview**: Switch to the "3D View" tab to see the model.
4.  **Download**: Click "Download STL" to save the model.

## Tech Stack

- **Frontend**: Vanilla JavaScript, HTML5, CSS3
- **3D Rendering**: Three.js
- **Export**: STLExporter (Three.js addon)
