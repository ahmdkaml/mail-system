# Mail System

A full-stack email application built with Java and Spring Boot, with a RESTful backend and a separate frontend application.

The project was developed incrementally, starting from the domain models and persistence layer and expanding into services, REST endpoints, DTOs, validation, email management, and application-level design patterns.

## Tech Stack

### Backend
- Java 21
- Spring Boot 3.4.12
- Spring Web
- Spring Data JPA
- Spring WebSocket
- Spring Validation
- Spring Security Crypto
- H2 Database
- Maven

### Frontend
- Angular
- Bootstrap

## Features

- User registration and login
- Contact management
- Email composition and sending
- Draft emails
- Email attachments
- Inbox, Sent, Trash, and custom folders
- Email search and filtering
- Pagination
- Read/unread email state
- Move emails to trash and restore them
- Permanent email deletion
- Email labels/folders
- Attachment downloads
- Scheduled trash cleanup
- RESTful API
- WebSocket support

## Backend Architecture

The backend follows a layered structure separating the main responsibilities of the application:

- **Controllers** — REST API endpoints
- **Services** — application and business logic
- **Repositories** — persistence and data access
- **Models** — domain entities
- **DTOs** — request and response objects
- **Adapters** — conversion between entities and DTOs
- **Factories** — creation of different email types
- **Decorators** — additional behavior such as email logging
- **Policies** — application-specific decision logic
- **Jobs / Schedulers** — background and scheduled operations
- **Exception Handling** — centralized API validation/error handling

## REST API

The backend exposes endpoints for operations including:

- User registration and authentication
- Contact management
- Folder/label management
- Sending emails
- Sending emails with attachments
- Draft creation and management
- Inbox, Sent, and Trash retrieval
- Email search
- Email deletion and restoration
- Read/unread state management
- Attachment retrieval

The API uses DTOs to separate external request/response representations from the underlying persistence entities.

## Design Patterns

The project includes several object-oriented design patterns, including:

- **Adapter Pattern** — converts email entities into response DTOs.
- **Factory Pattern** — creates different types of email entities.
- **Decorator Pattern** — adds behavior around email sending operations.

## Running the Backend

### Requirements

- Java 21
- Maven

### Start the application

From the backend project directory:

```bash
mvn spring-boot:run
