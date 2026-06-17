# Drift - Location-Based Messaging App

Drift is a location-based messaging application that allows users to create and discover text messages ("bottles") at specific locations.

## Project Structure

```
Bottle/
├── DriftApp/                    # iOS SwiftUI Application
│   ├── DriftApp.xcodeproj/     # Xcode project
│   ├── DriftApp/               # Source code
│   │   ├── DriftAppApp.swift   # App entry point
│   │   ├── ContentView.swift   # Main view with authentication
│   │   ├── MapView.swift       # Map view with bottle pins
│   │   ├── BottleDetailView.swift # Bottle detail view
│   │   ├── CreateBottleView.swift # Create new bottle view
│   │   ├── AuthenticationManager.swift # Apple Sign In handling
│   │   ├── LocationManager.swift # Location services
│   │   ├── APIService.swift    # API communication
│   │   ├── Bottle.swift        # Data models
│   │   └── Theme.swift         # Visual theme and components
│   ├── Assets.xcassets/        # App assets
│   ├── Info.plist              # App configuration
│   └── DriftApp.entitlements   # App entitlements
│
├── api/                         # Cloudflare Worker API
│   ├── src/
│   │   ├── index.ts            # Main entry point
│   │   ├── auth.ts             # Apple authentication
│   │   ├── bottles.ts          # Bottle CRUD operations
│   │   ├── reports.ts          # Reporting system
│   │   └── middleware.ts       # Rate limiting and audit logging
│   ├── migrations/
│   │   └── 0001_create_tables.sql # Database schema
│   ├── wrangler.jsonc          # Cloudflare configuration
│   ├── package.json            # Node.js dependencies
│   └── tsconfig.json           # TypeScript configuration
│
├── PrivacyPolicy.md            # Privacy policy
├── TermsOfService.md           # Terms of service
└── README.md                   # This file
```

## Features

### Core Functionality
- **Apple Sign In**: Secure authentication without storing personal information
- **Location-Based Discovery**: Find bottles within 2km of your location
- **Proximity Reading**: Read bottle content only when within 200m
- **Comments**: Leave comments on bottles you've opened
- **Expiration**: Bottles automatically expire after 7 days, 30 days, or never

### Safety Features
- **Rate Limiting**: Prevents abuse through API rate limits
- **Reporting System**: Users can report inappropriate content
- **Auto-Hide**: Content with multiple reports is automatically hidden
- **Content Moderation**: Basic text filtering for inappropriate content
- **Privacy Protection**: No real names or precise locations are shared

## Setup Instructions

### Prerequisites
- Xcode 15.0+ (for iOS app)
- Node.js 18+ (for API)
- Cloudflare account (for deployment)
- PostgreSQL database with PostGIS extension

### iOS App Setup
1. Open `DriftApp/DriftApp.xcodeproj` in Xcode
2. Configure your development team and bundle identifier
3. Update `APIService.swift` with your Cloudflare Worker URL
4. Build and run on a physical device (location services required)

### API Setup
1. Navigate to `api/` directory
2. Install dependencies: `npm install`
3. Configure `wrangler.jsonc` with your Hyperdrive ID
4. Set up your PostgreSQL database with the schema in `migrations/`
5. Deploy to Cloudflare: `npm run deploy`

### Database Setup
1. Create a PostgreSQL database with PostGIS extension
2. Run the migration script: `migrations/0001_create_tables.sql`
3. Configure Hyperdrive in Cloudflare dashboard

## Deployment

### iOS App
1. Archive the app in Xcode
2. Upload to App Store Connect
3. Submit for TestFlight testing
4. Submit for App Store review

### API
1. Configure environment variables in Cloudflare
2. Deploy using Wrangler: `npm run deploy`
3. Monitor using Cloudflare dashboard

## Testing

### Manual Testing Checklist
- [ ] Apple Sign In works correctly
- [ ] Location permission request appears
- [ ] Nearby bottles appear on map
- [ ] Can create new bottle
- [ ] Can open bottle when within 200m
- [ ] Can leave comment on bottle
- [ ] Rate limiting works correctly
- [ ] Reporting system works
- [ ] Expired bottles are not shown
- [ ] App handles permission denial gracefully

### API Testing
- [ ] Authentication endpoint works
- [ ] Bottle creation works with validation
- [ ] Nearby search returns correct results
- [ ] Distance checking works correctly
- [ ] Rate limiting prevents abuse
- [ ] Reporting and auto-hide work

## Environment Variables

### iOS App
No environment variables required (configured in code)

### API
- `DATABASE_URL`: PostgreSQL connection string
- `HYPERDRIVE_ID`: Cloudflare Hyperdrive binding ID

## Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request

## License

This project is proprietary software. All rights reserved.

## Support

For support, please contact [Your Contact Email]
# Drift App
