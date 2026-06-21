# Event Ticket Booking System - Frontend

A modern, responsive React-based frontend for an event ticket booking system with real-time seat reservation and booking confirmation features.

## Features

✅ **Event Listing** - Browse all available events with details (date, venue, total seats)
✅ **Interactive Seat Selection** - Color-coded seat grid with real-time status updates
✅ **10-Minute Reservation Timer** - Hold seats for 10 minutes before confirming booking
✅ **Comprehensive Error Handling** - User-friendly error messages and validation
✅ **Booking Confirmation** - Modal-based confirmation for final booking step
✅ **Responsive Design** - Mobile-friendly UI with Tailwind CSS
✅ **Real-time Seat Status** - Available, Reserved, Booked status with visual indicators
✅ **Loading States** - Loading spinners and disabled buttons during API calls

## Tech Stack

- **Framework**: Next.js 16.2.9 (React 19.2.4)
- **Styling**: Tailwind CSS 4
- **HTTP Client**: Axios 1.18.0
- **Language**: TypeScript 5

## Project Structure

```
frontend/
├── app/
│   ├── layout.tsx           # Root layout with metadata
│   ├── page.tsx             # Events list page
│   ├── globals.css          # Global styles
│   └── event/
│       └── [id]/
│           └── page.tsx     # Event detail & booking page
├── src/
│   ├── api/
│   │   └── booking.api.ts   # API service with axios
│   └── components/
│       ├── SeatGrid.tsx         # Interactive seat selection grid
│       ├── Timer.tsx            # 10-minute countdown timer
│       ├── Toast.tsx            # Toast notifications
│       ├── LoadingSpinner.tsx   # Loading indicator
│       └── ConfirmationModal.tsx # Booking confirmation modal
├── package.json
├── tsconfig.json
├── tailwind.config.js
└── next.config.ts
```

## Prerequisites

- Node.js 18+ and npm/yarn
- Backend API running on `http://localhost:5001/api/booking`

## Installation & Setup

### 1. Install Dependencies
```bash
cd frontend
npm install
```

### 2. Start Development Server
```bash
npm run dev
```

The application will be available at [http://localhost:3000](http://localhost:3000)

### 3. Build for Production
```bash
npm run build
npm start
```

## API Integration

The frontend communicates with the backend via the following endpoints:

- `GET /api/booking/events` - Fetch all events
- `GET /api/booking/events/:id` - Get event details with seats
- `POST /api/booking/reserve` - Reserve seats (10-minute hold)
- `POST /api/booking/bookings` - Confirm booking

**Base URL**: `http://localhost:5001/api/booking` (configured in `src/api/booking.api.ts`)

## User Flow

### Step 1: Browse Events
- User lands on home page seeing all available events
- Each event card displays: name, venue, date/time, and total seats
- Click "View Seats" to proceed to booking

### Step 2: Select Seats
- Interactive grid shows seat status with color coding:
  - 🟢 **Green**: Available (clickable)
  - 🔵 **Blue**: Selected
  - 🟡 **Yellow**: Reserved by others
  - 🔴 **Red**: Booked
- Select multiple seats by clicking
- Selected seats display below the grid for confirmation

### Step 3: Reserve Seats
- Click "Reserve" button to hold seats for 10 minutes
- System shows countdown timer
- Reservation details and timer displayed prominently
- User can "Change Seats" to go back

### Step 4: Confirm Booking
- Within the 10-minute window, click "Confirm Booking"
- Confirmation modal appears asking for final confirmation
- Upon success, shows success message with booked seats
- Automatic refresh of event data to reflect changes

## Component Documentation

### SeatGrid Component
Interactive grid for selecting seats.
```tsx
<SeatGrid
  seats={seats}           // Array of seat objects
  selectedSeats={selectedSeats}
  setSelectedSeats={setSelectedSeats}
  disabled={false}        // Disable during API calls
/>
```

### Timer Component
Countdown timer for 10-minute reservation window.
```tsx
<Timer
  initialSeconds={600}    // 10 minutes
  onExpire={handleExpire} // Callback when timer expires
/>
```

### Toast Component
Notification system for user feedback.
```tsx
<Toast
  message="Success!"
  type="success|error|warning|info"
  duration={4000}         // Auto-hide after 4 seconds
  onClose={() => {}}
/>
```

### ConfirmationModal Component
Modal for critical confirmations.
```tsx
<ConfirmationModal
  title="Confirm Booking"
  message="Proceed with booking?"
  confirmText="Yes"
  cancelText="No"
  onConfirm={handleConfirm}
  onCancel={handleCancel}
  isLoading={false}
/>
```

## Key Design Decisions

### 1. Double-Booking Prevention
- **Frontend**: Disables already-reserved/booked seats
- **Backend**: Atomic operations ensure atomicity (implementation in backend)
- **Validation**: Client-side checks + server-side validation

### 2. State Management
- **React Hooks**: `useState` for component state, `useEffect` for side effects
- **Booking Steps**: Tracked with `bookingStep` state ("selecting" → "reserved" → "confirming")
- **Real-time Updates**: Auto-reload event data after reservation/booking

### 3. Error Handling
- **Try-Catch**: Wrapped all async API calls
- **User Feedback**: Toast notifications for all user actions
- **Fallback UI**: Graceful degradation (loading states, error messages)
- **Auto-Recovery**: Automatic data refresh if errors occur

### 4. UX Optimizations
- **Loading States**: Disabled buttons during API calls with spinner feedback
- **Timer Urgency**: Visual color change (blue → yellow → red) as time runs out
- **Confirmation Flow**: Modal ensures intentional booking confirmation
- **Responsive Design**: Mobile-first Tailwind CSS approach
- **Progress Indicator**: Visual step indicator (Select → Reserve → Confirm)

### 5. API Error Handling
- Comprehensive error interceptor in `booking.api.ts`
- Meaningful error messages from backend propagated to UI
- Connection timeout (10 seconds)
- Automatic error message display to users

## Assumptions

1. **Backend API** is running on `http://localhost:5001`
2. **User Authentication**: Hardcoded userId "user123" (production would use real auth)
3. **Seat Format**: Seats identified by `seatNumber` (e.g., "A1", "B5")
4. **Reservation TTL**: 10-minute expiration on server-side
5. **CORS**: Backend configured to accept frontend requests
6. **Date Format**: ISO 8601 format for date/time fields

## Performance Considerations

- **Lazy Loading**: Components load on demand
- **Optimized Rendering**: Avoid unnecessary re-renders with proper dependency arrays
- **Efficient State**: Minimal state updates, no prop drilling
- **Debounced Actions**: Button disabled during API calls prevents duplicate requests

## Security Notes

- **CORS**: Ensure backend has proper CORS configuration
- **HTTPS**: Use HTTPS in production
- **XSS Prevention**: React auto-escapes user input
- **CSRF**: Backend should implement CSRF tokens for state-changing operations

## Troubleshooting

### Issue: API Connection Error
- **Solution**: Ensure backend is running on `http://localhost:5001`
- Check CORS configuration in backend

### Issue: Seats Not Loading
- **Solution**: Verify event ID is valid
- Check backend `/api/booking/events/:id` endpoint

### Issue: Reservation Expires Too Quickly
- **Solution**: Timer is client-side. Ensure server has 600-second TTL

### Issue: Duplicate Bookings
- **Solution**: Ensure backend has atomic operations/transactions
- Check if seat status is updated correctly after booking

## Development

### Run Tests (if added)
```bash
npm test
```

### Lint Code
```bash
npm run lint
```

### Format Code
```bash
npm run format
```

## Future Enhancements

- [ ] User authentication & registration
- [ ] Payment integration (Stripe/Razorpay)
- [ ] Email confirmation notifications
- [ ] Booking history & ticket download
- [ ] Admin dashboard for event management
- [ ] Real-time seat updates using WebSockets
- [ ] Multiple language support
- [ ] Dark mode toggle
- [ ] Accessibility improvements (WCAG 2.1)

## License

MIT

## Support

For issues or questions, contact the development team.
