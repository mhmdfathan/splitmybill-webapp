# SplitBill Web App

This is a React web app for a split bill Telegram bot. Users can manually input JSON data representing items and prices, view each item as a draggable card, and assign items to people by dragging cards. Future versions will integrate with a splitbill microservice and Telegram.

## Getting Started

1. Install dependencies:
	```bash
	npm install
	```
2. Start the development server:
	```bash
	npm run dev
	```

## Features
- Manual JSON input for items and prices
- Draggable cards for each item
- Assign items to people by dragging
- Modern UI (React + Material-UI)

## Roadmap
- Integrate with splitbill microservice
- Telegram bot integration

## Drag-and-Drop Feature

The drag-and-drop functionality is implemented using the `dnd-kit` library. This allows users to easily assign items to people by dragging cards. The library provides:

- **Customizable drag-and-drop interactions**
- **Accessibility features**
- **Smooth animations**

To learn more about `dnd-kit`, visit [dnd-kit documentation](https://dndkit.com/).
