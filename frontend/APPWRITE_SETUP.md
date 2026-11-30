# Appwrite Subscription System Setup Guide

This guide will help you set up the Appwrite authentication system with subscription management for your X-Stream application.

## Prerequisites

1. Appwrite Cloud account or self-hosted Appwrite instance
2. Admin access to your Appwrite console

## Step 1: Create Appwrite Project

1. Go to [Appwrite Console](https://cloud.appwrite.io)
2. Create a new project
3. Note down your Project ID (already in your .env file)

## Step 2: Configure Authentication

1. In your Appwrite console, go to **Auth**
2. Enable **Email/Password** authentication
3. Set your app domain in **Settings > Domains**

## Step 3: Set Up Database (Optional - for advanced user management)

If you want to store additional user data:

1. Go to **Databases** in Appwrite console
2. Create a new database
3. Create a collection called "users" with these attributes:
   - `userId` (string, required) - Appwrite user ID
   - `subscriptionType` (string) - Basic, Premium, etc.
   - `subscriptionStatus` (string) - Active, Expired, None
   - `expiryDate` (datetime) - Subscription expiry date
   - `createdAt` (datetime)

4. Update your `.env` file with the database and collection IDs

## Step 4: Create Users Manually

### Method 1: Via Appwrite Console (Recommended)
1. Go to **Auth > Users** in Appwrite console
2. Click **Create User**
3. Enter email and password
4. After creating the user, click on the user to edit
5. Go to **Preferences** tab
6. Add subscription data in JSON format:
```json
{
  "subscription": {
    "expiryDate": "2024-12-31",
    "type": "premium"
  }
}
```

### Method 2: Via API (for bulk operations)
You can use Appwrite's Server SDK to create users programmatically.

## Step 5: Managing User Subscriptions

### Adding/Updating Subscription via Console:
1. Go to **Auth > Users**
2. Select the user
3. Go to **Preferences** tab
4. Update the subscription object:

For Active Subscription:
```json
{
  "subscription": {
    "expiryDate": "2025-06-01",
    "type": "premium"
  }
}
```

For Expired/No Subscription:
```json
{
  "subscription": {
    "expiryDate": "2024-01-01",
    "type": "expired"
  }
}
```

Or remove the subscription object entirely for no subscription.

## Step 6: Environment Variables

Update your `.env` file:
```env
VITE_APPWRITE_ENDPOINT=https://fra.cloud.appwrite.io/v1
VITE_APPWRITE_PROJECT_ID=your_project_id
VITE_APPWRITE_DATABASE_ID=your_database_id (optional)
VITE_APPWRITE_COLLECTION_ID=your_collection_id (optional)
```

## How the System Works

1. **Authentication**: Users log in with email/password
2. **Subscription Check**: System checks user preferences for subscription data
3. **Access Control**: 
   - Valid subscription → Access granted
   - Expired/No subscription → Subscription required page
   - Not logged in → Login page

## User Flow

1. User visits the site
2. If not logged in → Login page
3. If logged in but no valid subscription → Subscription required page
4. If logged in with valid subscription → Full access to content

## Managing Subscriptions

### To give a user access:
1. Go to Appwrite Console > Auth > Users
2. Click on the user
3. Go to Preferences tab
4. Add/update subscription with future expiry date

### To revoke access:
1. Update the subscription with past expiry date
2. Or remove the subscription object entirely

### To extend subscription:
1. Update the expiryDate to a future date

## Security Notes

- Users cannot modify their own subscription data
- Subscription data is stored in user preferences (server-side)
- The system automatically checks expiry dates
- All subscription logic is handled client-side but data is server-controlled

## Troubleshooting

1. **Login not working**: Check if Email/Password auth is enabled in Appwrite
2. **Subscription not updating**: Ensure JSON format is correct in preferences
3. **Environment variables**: Make sure all VITE_ prefixed variables are set correctly

## Support

For issues with this authentication system, check:
1. Appwrite console for user data
2. Browser console for authentication errors
3. Network tab for API call failures
