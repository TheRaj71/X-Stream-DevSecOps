# X-Stream Appwrite User Management Guide

Your Appwrite authentication system is now fully configured and ready to use! Here's how to manage users and their subscriptions.

## Current Setup Status ✅

### Environment Configuration
- **Project ID**: `676f7581000270300a22`
- **Endpoint**: `https://fra.cloud.appwrite.io/v1`
- **Authentication**: Email/Password enabled
- **Subscription Storage**: User Preferences (no separate database needed)

### Application Flow
1. **Not Logged In** → Shows Login Page
2. **Logged In + Valid Subscription** → Full Content Access
3. **Logged In + No/Expired Subscription** → Subscription Required Page

## Current Users (4 total)

### 1. Super Administrator
- **Email**: `superadmin@yourapp.com`
- **Password**: *(Set during creation)*
- **Subscription**: Permanent (expires 2026-12-31)
- **Access**: Full admin access

### 2. Normal Administrator  
- **Email**: `admin@yourapp.com`
- **Password**: *(Set during creation)*
- **Subscription**: Permanent (expires 2026-12-31)
- **Access**: Admin access

### 3. Test User (Active Subscription)
- **Email**: `testuser@yourapp.com`
- **Password**: `testpass123`
- **Subscription**: Premium (expires 2025-12-31)
- **Access**: Full content access

### 4. Expired User (No Access)
- **Email**: `expired@yourapp.com`
- **Password**: `expiredpass123`
- **Subscription**: Expired (expired 2024-01-01)
- **Access**: Will see subscription required page

## How to Manage User Subscriptions

### Method 1: Via Appwrite Console (Recommended)
1. Go to [Appwrite Console](https://cloud.appwrite.io)
2. Navigate to **Auth > Users**
3. Click on the user you want to manage
4. Go to **Preferences** tab
5. Update the subscription object

### Method 2: Via Appwrite MCP (Command Line)
You can use the Appwrite MCP tools as demonstrated in the setup.

## Subscription Preference Formats

### Active Subscription
```json
{
  "subscription": {
    "expiryDate": "2025-12-31T23:59:59.000Z",
    "type": "premium"
  }
}
```

### Expired Subscription
```json
{
  "subscription": {
    "expiryDate": "2024-01-01T23:59:59.000Z",
    "type": "expired"
  }
}
```

### No Subscription
Simply remove the entire `subscription` object or leave preferences empty.

## Common Management Tasks

### Give User Access
1. Set `expiryDate` to a future date
2. Set `type` to "premium", "basic", or "permanent"

### Revoke User Access
1. Set `expiryDate` to a past date
2. Or remove the subscription object entirely

### Extend Subscription
1. Update `expiryDate` to a new future date

### Create New User
```javascript
// Example user creation
{
  "user_id": "unique_user_id",
  "email": "user@example.com", 
  "password": "securepassword123",
  "name": "User Name"
}
```

## Subscription Types Supported

- **`permanent`**: Never expires (for admins)
- **`premium`**: Premium access with expiry date
- **`basic`**: Basic access with expiry date  
- **`expired`**: Explicitly expired subscription

## Testing the System

### Test Login Flows
1. **With Active Subscription**: Login as `testuser@yourapp.com` / `testpass123`
   - Should see full content
   
2. **With Expired Subscription**: Login as `expired@yourapp.com` / `expiredpass123`
   - Should see subscription required page

3. **Admin Access**: Login as `superadmin@yourapp.com` or `admin@yourapp.com`
   - Should have permanent access

## Security Features

✅ **Server-Side Validation**: Subscription data stored in Appwrite (user cannot modify)
✅ **Automatic Expiry Check**: System automatically compares expiry dates
✅ **Protected Routes**: All content routes are protected by authentication
✅ **Session Management**: Proper login/logout handling

## Troubleshooting

### User Can't Login
- Check email/password in Appwrite console
- Verify user status is active
- Check browser console for errors

### Subscription Not Working
- Verify subscription object format in user preferences
- Check expiry date format (ISO 8601)
- Ensure subscription type is set

### App Not Loading
- Verify environment variables are correct
- Check Appwrite project ID and endpoint
- Confirm authentication is enabled in Appwrite console

## Quick Commands for User Management

### Check All Users
Visit Appwrite Console > Auth > Users

### Update User Subscription (Console)
1. Click user → Preferences tab
2. Edit JSON directly
3. Save changes

### Monitor User Activity
Check user logs in Appwrite console for login attempts and session activity.

---

**Your X-Stream authentication system is now fully operational!** 🎉

Users will automatically be checked for valid subscriptions and granted/denied access accordingly. You can easily manage all users through the Appwrite console by updating their preference data.
