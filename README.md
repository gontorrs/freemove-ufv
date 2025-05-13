# FreeMove

## Project Overview
FreeMove is a mobile application designed to improve the navigation experience for people with reduced mobility. The app provides real-time updates, accessible routing, user-contributed information, and an inclusive design to ensure a smooth and efficient travel experience in urban environments.

## Team Members
- **Gonzalo Torras Serrano**
- **Guillermo Pérez Pérez**
- **Paula de la Hoz Méndez**
- **Justo López Sanz**

## Objectives
- Develop a user-friendly app that enhances urban mobility for people with disabilities.
- Implement structured project management using Scrum methodology.
- Deliver a high-quality solution through teamwork, collaboration, and strong communication.

## Problem Statement
Navigating cities can be challenging for individuals with reduced mobility. Existing navigation apps, such as Google Maps, provide accessibility information but do not optimize routes accordingly. FreeMove aims to bridge this gap by offering:
- Adaptive routes that prioritize stations with elevators and ramps.
- Real-time updates for transit accessibility.
- User-generated feedback for better accessibility insights.

## Features
- **Accessible Routing:** Ensures optimized travel paths based on accessibility.
- **Real-Time Updates:** Provides live transit tracking using GTFS and GTFS Realtime.
- **User Contributions:** Allows users to report accessibility issues and improvements.
- **Intuitive Design:** A user-friendly interface designed with accessibility in mind.

## Technologies Used
- **Backend:** FastAPI (Python) for high-performance API handling.
- **Frontend:** React framework and Leaflet.js library for interactive maps.
- **Data Sources:** Citram Python API for CRTM (Consorcio Regional de Transportes de Madrid)
- **Deployment:** Docker for containerization, Fly.io for hosting.
- **Version Control:** GitHub for source code management.
- **Project Management:** Word, Outlook, Discord for communication, and Figma for UI/UX design.

## Scope
FreeMove will be launched as a pilot project covering a small portion of Madrid Metro network system.

The project will also integrate nearby bus stops to offer multi-modal navigation options.

## Organization and Workflow
- **Communication:** WhatsApp for informal discussions, Discord for meetings.
- **Progress Tracking:** Checklist for milestone tracking and accountability.
- **Meetings:** Two weekly meetings (one in class, one additional as needed).
- **Commitments:** Clear communication, timely task completion, and mutual support.

## Installation
Clone the repository:
```sh
 git clone https://github.com/UFV-INGINF/projects-ii-code-a-freemove.git
```

## Containers creation and deployment
To get started with the backend and frontend containers working, it is only needed to run the following command (as it has all been set up to start automatically inside the .yml file):
```sh
docker compose up --build
```
You must take into account the loading times of the stops into the backend container is of a few minutes for each zip code, it will take a around ten minutes to display three or four zip codes. 

## Contribution Guidelines
- Follow best coding practices and maintain clear documentation.
- Submit pull requests for code reviews.
- Adhere to the Scrum methodology for development and task management.

## Contact
For more information, reach out to any team members for project discussions.
