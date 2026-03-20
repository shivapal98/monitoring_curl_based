# Local Monitoring Tool

A comprehensive full-stack application designed to monitor the uptime and latency of various URLs in real-time. The project consists of a **Node.js/Express backend** that continuously polls target URLs and a **React/Vite frontend** that visualizes the monitoring data using beautiful charts and animations.

## Project Structure
- **/server**: The Express backend that manages the polling logic (every 2 seconds), handles API requests, and stores historical data persistently in a local JSON file.
- **/client**: The React frontend built with Vite, Tailwind CSS, Recharts for data visualization, and Framer Motion for smooth animations.

## Prerequisites
- **Node.js** (v18 or higher recommended)
- **npm** (comes with Node.js)

## How to Run the Application

To run this application locally, you will need to start both the server and the client in separate terminal windows.

### 1. Start the Backend Server
First, navigate to the `server` directory, install the necessary dependencies, and start the backend:
```bash
cd server
npm install
npm start
```
The server will start running on `http://localhost:3001`.

### 2. Start the Frontend Client
Open a **new** terminal window, navigate to the `client` directory, install dependencies, and start the development server:
```bash
cd client
npm install
npm run dev
```
The Vite development server will start, typically accessible at `http://localhost:5173`. Open this URL in your browser to view the monitoring dashboard.

## Features
- Add and remove URLs to monitor dynamically.
- Real-time periodic polling to check HTTP status and latency.
- Visual charts mapping out uptime and response times.
- Clean, responsive UI with a modern dark/glassmorphic theme.

---

## Author
**Shiva Pal**  
GitHub: [@shivapal98](https://github.com/shivapal98)
Email: shivapalsinghjadaun@gmail.com
