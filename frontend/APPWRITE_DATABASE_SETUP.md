# Appwrite Database & Collection Setup Instructions

This guide provides detailed instructions for setting up the Appwrite database, collections, and understanding how the subscription system works with clusters.

## Overview

The X-Stream application uses Appwrite for:
1. **Authentication** - User login/logout management
2. **Subscription Management** - Storing user subscription data
3. **Access Control** - Determining content access based on subscription status

## Appwrite Project Structure

```
Appwrite Project (676f7581000270300a22)
├── Auth (Users)
│   ├── User 1 (email + password)
│   ├── User 2 (email + password)
│   └── User Preferences (subscription data)
├── Databases
│   └── xstream_db
│       └── subscriptions (collection)
│           ├── Document 1 (user subscription)
│           ├── Document 2 (user subscription)
│           └── ...
└── Storage (optional - for user avatars)
```

## Step-by-Step Database Setup

### 1. Create Database

**In Appwrite Console:**
1. Navigate to **Databases** section
2. Click **Create Database**
3. Database ID: `xstream_db`
4. Database Name: `Xstream Subscriptions`
5. Click **Create**

### 2. Create Subscriptions Collection

**Collection Details:**
- Collection ID: `subscriptions`
- Collection Name: `User Subscriptions`
- Permissions: Read/Write for authenticated users only

**In Appwrite Console:**
1. Inside `xstream_db` database
2. Click **Create Collection**
3. Collection ID: `subscriptions`
4. Collection Name: `User Subscriptions`
5. Click **Create**

### 3. Collection Attributes Schema

Create the following attributes in the `subscriptions` collection:

| Attribute | Type | Size | Required | Default | Description |
|-----------|------|------|----------|---------|-------------|
| `userId` | String | 255 | Yes | - | Appwrite User ID |
| `email` | String | 255 | Yes | - | User email address |
| `subscriptionType` | String | 50 | Yes | "none" | Plan type: basic, premium, enterprise |
| `subscriptionStatus` | String | 20 | Yes | "inactive" | Status: active, expired, suspended |
| `startDate` | DateTime | - | No | - | Subscription start date |
| `expiryDate` | DateTime | - | No | - | Subscription expiry date |
| `isActive` | Boolean | - | Yes | false | Quick access flag |
| `createdAt` | DateTime | - | Yes | now() | Record creation time |
| `updatedAt` | DateTime | - | Yes | now() | Last update time |

**How to add attributes:**
1. Open the `subscriptions` collection
2. Go to **Attributes** tab
3. Click **Create Attribute** for each field
4. Configure as per the table above

### 4. Collection Indexes

Create indexes for better performance:

| Index Name | Type | Attributes | Description |
|------------|------|------------|-------------|
| `idx_userId` | Key | `userId` | Find user subscription quickly |
| `idx_email` | Key | `email` | Email-based lookups |
| `idx_status` | Key | `subscriptionStatus` | Filter by status |
| `idx_expiry` | Key | `expiryDate` | Check expiring subscriptions |

### 5. Collection Permissions

Set up proper permissions:

**Read Permissions:**
- `users` (authenticated users can read their own data)

**Write Permissions:**
- `admins` (only admins can create/update subscriptions)

**Delete Permissions:**
- `admins` (only admins can delete subscriptions)

## How the System Works

### Current Implementation (User Preferences)
```javascript
// Subscription data stored in user preferences
{
  "subscription": {
    "expiryDate": "2025-06-01",
    "type": "premium"
  }
}
```

### Enhanced Implementation (Database Collection)
```javascript
// Subscription document in collection
{
  "$id": "unique_document_id",
  "userId": "user_appwrite_id",
  "email": "user@example.com",
  "subscriptionType": "premium",
  "subscriptionStatus": "active",
  "startDate": "2024-01-01T00:00:00.000Z",
  "expiryDate": "2025-06-01T00:00:00.000Z",
  "isActive": true,
  "createdAt": "2024-01-01T00:00:00.000Z",
  "updatedAt": "2024-01-01T00:00:00.000Z"
}
```

## Data Flow & Logic

### 1. User Authentication Flow
```
User Login → Appwrite Auth → Get User ID → Check Subscription → Grant/Deny Access
```

### 2. Subscription Check Logic
```javascript
const checkSubscription = async (userId) => {
  // Method 1: User Preferences (Current)
  const prefs = await account.getPrefs();
  const subscription = prefs.subscription;
  
  // Method 2: Database Collection (Enhanced)
  const subscription = await databases.getDocument(
    'xstream_db',
    'subscriptions',
    userId
  );
  
  // Check if subscription is valid
  const now = new Date();
  const expiryDate = new Date(subscription.expiryDate);
  
  return {
    isActive: expiryDate > now,
    expiryDate: subscription.expiryDate,
    type: subscription.type
  };
}
```

### 3. Access Control Matrix

| User Status | Subscription Status | Access Level |
|-------------|-------------------|--------------|
| Not Logged In | N/A | Login Page |
| Logged In | No Subscription | Subscription Required Page |
| Logged In | Expired | Subscription Required Page |
| Logged In | Active | Full Content Access |

## Environment Variables Setup

Update your `.env` file:

```env
# Appwrite Configuration
VITE_APPWRITE_ENDPOINT=https://fra.cloud.appwrite.io/v1
VITE_APPWRITE_PROJECT_ID=676f7581000270300a22
VITE_APPWRITE_DATABASE_ID=xstream_db
VITE_APPWRITE_COLLECTION_ID=subscriptions
```

## Admin Management

### Creating Users
1. **Appwrite Console > Auth > Users**
2. Click **Create User**
3. Enter email and password
4. Save user

### Managing Subscriptions

#### Method 1: User Preferences (Simple)
1. Go to user in Appwrite Console
2. **Preferences** tab
3. Add JSON:
```json
{
  "subscription": {
    "expiryDate": "2025-06-01",
    "type": "premium"
  }
}
```

#### Method 2: Database Collection (Advanced)
1. Go to **Databases > xstream_db > subscriptions**
2. Click **Create Document**
3. Fill in the subscription details
4. Save document

### Bulk Operations
Use Appwrite's REST API or Server SDK for bulk user creation and subscription management.

## Monitoring & Analytics

### Subscription Queries
```javascript
// Get all active subscriptions
const activeSubscriptions = await databases.listDocuments(
  'xstream_db',
  'subscriptions',
  [
    Query.equal('subscriptionStatus', 'active'),
    Query.greaterThan('expiryDate', new Date().toISOString())
  ]
);

// Get expiring subscriptions (next 7 days)
const expiringSubscriptions = await databases.listDocuments(
  'xstream_db',
  'subscriptions',
  [
    Query.greaterThan('expiryDate', new Date().toISOString()),
    Query.lessThan('expiryDate', new Date(Date.now() + 7*24*60*60*1000).toISOString())
  ]
);
```

## Migration Strategy

### From User Preferences to Database Collection

1. **Phase 1**: Set up database collection alongside existing system
2. **Phase 2**: Migrate existing user preferences to database
3. **Phase 3**: Update code to use database instead of preferences
4. **Phase 4**: Remove user preferences dependency

### Migration Script Template
```javascript
const migrateSubscriptions = async () => {
  const users = await account.list();
  
  for (const user of users.users) {
    const prefs = await account.getPrefs(user.$id);
    if (prefs.subscription) {
      // Create database document
      await databases.createDocument(
        'xstream_db',
        'subscriptions',
        user.$id,
        {
          userId: user.$id,
          email: user.email,
          subscriptionType: prefs.subscription.type,
          expiryDate: prefs.subscription.expiryDate,
          // ... other fields
        }
      );
    }
  }
};
```

## Security Considerations

1. **API Keys**: Use different API keys for development and production
2. **Permissions**: Ensure users can only access their own subscription data
3. **Validation**: Always validate subscription expiry on server-side
4. **Rate Limiting**: Implement rate limiting for subscription checks
5. **Audit Logs**: Track subscription changes for compliance

## Troubleshooting

### Common Issues

1. **Database Connection Errors**
   - Check endpoint URL
   - Verify project ID
   - Ensure API key has database permissions

2. **Permission Denied**
   - Check collection permissions
   - Verify user authentication
   - Ensure API key has required scopes

3. **Subscription Not Updating**
   - Check attribute schema
   - Verify JSON format in preferences
   - Ensure document exists in collection

### Debug Tools

1. **Appwrite Console Logs**
2. **Browser Developer Tools**
3. **Network Tab for API Calls**
4. **Console Logs in Application**

## Next Steps

1. Set up the database and collection as described
2. Update environment variables
3. Choose implementation method (preferences vs. database)
4. Test with sample users
5. Implement monitoring and analytics
6. Plan migration strategy if needed

---

**Note**: The current system works perfectly with user preferences. The database collection approach provides more advanced features like analytics, bulk operations, and better data management, but requires additional setup and migration.
