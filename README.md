
# HomeEase – Home Service Booking Platform

## Project Overview

HomeEase is a full-stack home service booking application designed to connect customers with professional service providers. The platform allows customers to explore services, select providers, schedule appointments, manage bookings and make payments.

Service providers can manage their profiles, services, pricing and availability, while administrators manage platform operations.

## Technology Stack

### Frontend
- React.js
- JavaScript
- HTML and CSS
- Vite
- Fetch API

### Backend
- Node.js
- Express.js
- REST APIs
- JWT Authentication
- bcrypt
- Express Validator

### Database
- PostgreSQL
- pgAdmin 4

### Development Tools
- Visual Studio Code
- Postman
- Git and GitHub
- npm
- Nodemon

## User Roles

### Customer
- User registration and login
- Browse service categories
- Explore available services
- View service providers
- Manage addresses
- Book home services
- Manage bookings and payments
- Receive notifications
- Raise complaints

### Service Provider
- Provider registration and login
- Create and update professional profile
- Manage service offerings
- Set service pricing
- Manage availability and time slots
- View assigned bookings
- Update service completion status

### Admin
- Secure admin login
- Manage customers and providers
- Verify service providers
- Manage categories and services
- Monitor bookings and payments
- Manage complaints
- View dashboard statistics

## Project Architecture

React Frontend
      |
      v
Express REST APIs
      |
      v
Routes
      |
      v
Middleware
      |
      v
Controllers
      |
      v
Models
      |
      v
PostgreSQL Database

## Project Structure

```text
HomeEase-app/
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   └── services/
│   ├── package.json
│   └── .env
│
├── backend/
│   ├── db/
│   │   ├── schema.sql
│   │   └── seed.sql
│   ├── src/
│   │   ├── config/
│   │   ├── constants/
│   │   ├── controllers/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── middlewares/
│   │   ├── utils/
│   │   ├── app.js
│   │   └── server.js
│   ├── .env
│   ├── .env.example
│   └── package.json
│
└── README.md
```

## Core Modules

- Authentication and Authorization
- User Management
- Category Management
- Service Management
- Provider Profile Management
- Provider Service Management
- Provider Availability Management
- Address Management
- Booking Management
- Payment Management
- Complaint Management
- Notification Management
- Admin Management

## Database Tables

- users
- addresses
- service_categories
- services
- provider_profiles
- provider_services
- availability
- bookings
- payments
- complaints
- notifications

## API Endpoints

### Authentication

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/auth/register | Register user |
| POST | /api/auth/login | Login user |
| GET | /api/auth/me | Get logged-in user |

### Category Management

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/categories | Get categories |
| GET | /api/categories/:id | Get category |
| POST | /api/categories | Create category |
| PUT | /api/categories/:id | Update category |
| DELETE | /api/categories/:id | Delete category |

### Service Management

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/services | Get services |
| GET | /api/services/:id | Get service details |
| POST | /api/services | Create service |
| PUT | /api/services/:id | Update service |
| DELETE | /api/services/:id | Deactivate service |

### Provider Management

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/providers | Get providers |
| GET | /api/providers/:id | Get provider details |
| POST | /api/providers/profile | Create profile |
| GET | /api/providers/profile | Get own profile |
| PUT | /api/providers/profile | Update profile |

### Provider Service Management

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/providers/services | Add service |
| GET | /api/providers/services | Get own services |
| PUT | /api/providers/services/:id | Update service |
| DELETE | /api/providers/services/:id | Deactivate service |

### Provider Availability

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/providers/availability | Add availability |
| GET | /api/providers/availability | Get own availability |
| PUT | /api/providers/availability/:id | Update availability |
| DELETE | /api/providers/availability/:id | Deactivate availability |
| GET | /api/providers/:id/availability | Get public slots |


### Address Management

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/addresses | Add customer address |
| GET | /api/addresses | Get customer addresses |
| GET | /api/addresses/:id | Get address details |
| PUT | /api/addresses/:id | Update address |
| DELETE | /api/addresses/:id | Delete address |

### Booking Management

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/bookings | Create a booking |
| GET | /api/bookings | Get user bookings |
| GET | /api/bookings/:id | Get booking details |
| PATCH | /api/bookings/:id/status | Update booking status |
| PATCH | /api/bookings/:id/cancel | Cancel booking |
| GET | /api/providers/bookings | Get provider bookings |

### Payment Management

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/payments | Create payment |
| GET | /api/payments | Get payment history |
| GET | /api/payments/:id | Get payment details |
| GET | /api/payments/booking/:bookingId | Get booking payment |

### Complaint Management

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/complaints | Raise a complaint |
| GET | /api/complaints | Get user complaints |
| GET | /api/complaints/:id | Get complaint details |
| PATCH | /api/complaints/:id/status | Update complaint status |

### Notification Management

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/notifications | Get user notifications |
| GET | /api/notifications/unread | Get unread notifications |
| PATCH | /api/notifications/:id/read | Mark notification as read |
| PATCH | /api/notifications/read-all | Mark all notifications as read |
| DELETE | /api/notifications/:id | Delete notification |

### Admin Management

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/admin/dashboard | Get dashboard statistics |
| GET | /api/admin/customers | Get all customers |
| GET | /api/admin/providers | Get all providers |
| GET | /api/admin/services | Get all services |
| GET | /api/admin/bookings | Get all bookings |
| GET | /api/admin/payments | Get all payments |
| GET | /api/admin/complaints | Get all complaints |
| PATCH | /api/admin/providers/:id/verify | Verify provider |
| PATCH | /api/admin/complaints/:id/status | Resolve complaint |


## Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/akhil-palla/HomeEase-app.git
cd HomeEase-app
```

### 2. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file inside the backend folder.

```env
PORT=5000
DB_HOST=localhost
DB_PORT=5432
DB_NAME=homeease
DB_USER=postgres
DB_PASSWORD=your_database_password
JWT_SECRET=your_secure_jwt_secret
JWT_EXPIRES_IN=1d
```

### 3. Database Setup

- Install PostgreSQL and pgAdmin.
- Create a database named `homeease`.
- Execute the `schema.sql` file.
- Execute the `seed.sql` file if required.
- Configure database credentials in the `.env` file.

### 4. Start Backend Server

```bash
npm run dev
```

Backend URL:

```text
http://localhost:5000
```

### 5. Frontend Setup

Open another terminal from the project root.

```bash
cd frontend
npm install
```

Create a `.env` file inside the frontend folder.

```env
VITE_API_BASE_URL=http://localhost:5000
```

Start the frontend:

```bash
npm run dev
```

Default frontend URL:

```text
http://localhost:5173
```

## Security Features

- JWT-based authentication
- Password hashing using bcrypt
- Role-based access control
- Protected API endpoints
- Input validation
- Parameterized SQL queries
- Centralized error handling
- Environment variable configuration
- CORS configuration
- Ownership-based access control
- Availability overlap validation

## Application Workflow

1. Admin creates service categories and services.
2. Providers register and create professional profiles.
3. Admin verifies provider profiles.
4. Providers add services, pricing and availability.
5. Customers register and log in.
6. Customers browse services and providers.
7. Customers select a provider and book a service.
8. Booking and payment details are managed.
9. Notifications are generated.
10. Providers complete assigned services.
11. Admin monitors platform activities.

## API Testing

Postman is used to test REST API endpoints, including:

- Registration and login
- JWT authentication
- CRUD operations
- Role-based authorization
- Input validation
- Error responses
- Provider availability validation

pgAdmin is used to verify database records and relationships.

## Team Contributions

### Para Pavani

- Backend project setup
- PostgreSQL database connectivity
- Environment configuration
- Authentication and Authorization
- Middleware and Error Handling
- Category Management
- Service Management
- Provider Profile Management
- Provider Service Management
- Provider Availability Management
- Frontend authentication integration
- API testing and validation

### Akhil Palla

- Database schema design
- Database seed data
- Address Management
- Booking Management
- Payment Management
- Complaint Management
- Notification Management
- Admin Management
- Assigned module integration

### Collaborative Work

- Backend architecture planning
- Database relationship design
- API integration
- GitHub branch management
- Code reviews
- Bug fixing
- End-to-end testing

## Git Branching Strategy

- main: Stable project version
- dev: Development and integration branch
- feature branches: Individual module development

Changes are developed in feature branches and submitted through pull requests for review before merging into the development branch.

## Project Status

The project is currently under development and integration. Core backend modules have been worked on, and frontend integration, remaining module verification and end-to-end testing are ongoing.

## Future Enhancements

- Online payment gateway integration
- Real-time notifications
- Customer ratings and reviews
- Location-based provider search
- Advanced admin analytics
- Automated API testing
- Cloud deployment

## Developers

- Para Pavani – Backend Developer
- Akhil Palla – Backend Developer

## Conclusion

HomeEase provides a centralized platform for connecting customers with home service professionals. The project focuses on secure authentication, modular backend architecture, efficient database management and a user-friendly service booking experience.
