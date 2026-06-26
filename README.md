# Greenwashing Checker

A web application designed to help users identify potential "greenwashing" in product marketing. By analyzing product descriptions or images of labels, it assesses environmental claims and provides a transparency risk score.

## Features
- **Text Analysis**: Paste product descriptions to receive an immediate sustainability risk assessment.
- **Image Analysis**: Upload images of product labels to extract text and evaluate claims.
- **Risk Visualization**: View a breakdown of risk levels using interactive charts.
- **Interactive UI**: A clean, modern interface with smooth animations and light/dark mode support.

## Tech Stack
- **Frontend**: React, Vite, Tailwind CSS, Framer Motion, Recharts
- **Backend**: Node.js, Express
- **AI**: Gemini API

## Getting Started
1. Install dependencies: `npm install`
2. Set the `GEMINI_API_KEY` environment variable.
3. Start the application: `npm run dev`

## Future Enhancements
- **Browser Extension**: Integrate directly into e-commerce sites to provide real-time alerts while shopping.
- **Community Database**: Build a crowdsourced list of brands verified for true sustainability.
- **Report Exporting**: Allow users to save their analysis reports as shareable PDFs.
- **Multilingual Support**: Expand analysis capabilities to cover international product labels and descriptions.
- **Personal History**: Implement user authentication to save past analysis history and track shopping habits.
- **Comparison Engine**: Compare sustainability metrics between two competing products side-by-side.
- **Educational Hub**: Include a learning module to educate users about common greenwashing tactics and legitimate sustainability certifications.
- **Environmental Impact Calculator**: Provide an estimated carbon footprint or waste reduction metric if a user switches to a more sustainable alternative.
- **Public API**: Expose analysis endpoints for other developers to integrate sustainability checks into their own applications.

## Contributing
We welcome contributions to help make this tool better! 
- If you have an idea for a new feature, please open an issue to discuss it.
- Pull requests for bug fixes and improvements are always welcome.
