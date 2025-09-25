# 🔗 Africa's Talking Callback Endpoints Setup

## Your New Ngrok URL: `https://48475188b39e.ngrok-free.app`

## 📋 Required Endpoints for Africa's Talking Dashboard

### 1. **SMS Callback URL** (For receiving incoming SMS)
```
https://48475188b39e.ngrok-free.app/api/sms/webhook
```
**What it does:** Receives SMS messages when students text your shortcode (23604)

**Africa's Talking Dashboard Settings:**
- **Service:** SMS
- **Callback URL:** `https://48475188b39e.ngrok-free.app/api/sms/webhook`
- **Method:** POST
- **Format:** application/x-www-form-urlencoded

### 2. **SMS Delivery Reports URL** (Optional - for delivery confirmations)
```
https://48475188b39e.ngrok-free.app/api/sms/delivery
```
**What it does:** Receives delivery status updates for SMS you send

### 3. **Voice Callback URL** (For future voice integration)
```
https://48475188b39e.ngrok-free.app/api/voice/call
```
**What it does:** Handles incoming voice calls to your number

## 🎯 Step-by-Step Setup in Africa's Talking Dashboard

### Step 1: Login to Dashboard
1. Go to: https://account.africastalking.com/
2. Login with your credentials

### Step 2: Configure SMS Settings
1. Navigate to: **SMS** → **Settings**
2. Set these URLs:

   **Callback URL (Incoming SMS):**
   ```
   https://48475188b39e.ngrok-free.app/api/sms/webhook
   ```
   
   **Delivery Reports URL:**
   ```
   https://48475188b39e.ngrok-free.app/api/sms/delivery
   ```

3. **HTTP Method:** POST
4. **Content Type:** application/x-www-form-urlencoded

### Step 3: Configure Your App (if using App-based setup)
1. Go to: **Apps** → **Your App Name**
2. Under **SMS Settings:**
   - **Callback URL:** `https://48475188b39e.ngrok-free.app/api/sms/webhook`
   - **Delivery Reports URL:** `https://48475188b39e.ngrok-free.app/api/sms/delivery`

### Step 4: Test the Integration
Send a test SMS to your shortcode: **23604**

## 🔍 What Each Endpoint Receives

### SMS Webhook (`/api/sms/webhook`)
**Receives when someone texts 23604:**
```
POST /api/sms/webhook
Content-Type: application/x-www-form-urlencoded

from=+254XXXXXXXXX&text=Hello&to=23604&id=MessageId&date=2025-09-25...
```

### SMS Delivery (`/api/sms/delivery`)
**Receives delivery confirmations:**
```
POST /api/sms/delivery
Content-Type: application/x-www-form-urlencoded

id=MessageId&status=Success&phoneNumber=+254XXXXXXXXX&cost=KES+2.00...
```

## 🧪 Testing Your Webhooks

### Test 1: Check if webhook is reachable
```bash
curl -X GET https://48475188b39e.ngrok-free.app/api/sms/webhook
```
Should return: `{"message": "SMS webhook is working! 📱"}`

### Test 2: Simulate incoming SMS
```bash
curl -X POST https://48475188b39e.ngrok-free.app/api/sms/webhook \
  -H "Content-Type: application/x-www-form-urlencoded" \
  -d "from=+254712345678&text=Hello&to=23604"
```

### Test 3: Send real SMS
Text any message to **23604** from your phone

## 🚀 Quick Setup Checklist

- [ ] ✅ Update ngrok URL in Africa's Talking dashboard
- [ ] ✅ Set SMS Callback URL: `https://48475188b39e.ngrok-free.app/api/sms/webhook`
- [ ] ✅ Set Delivery Reports URL: `https://48475188b39e.ngrok-free.app/api/sms/delivery`
- [ ] ✅ Ensure your local server is running on port 3000
- [ ] ✅ Keep ngrok tunnel active
- [ ] ✅ Test by sending SMS to 23604

## 📱 Expected Flow

1. **Student texts "Hello" to 23604**
2. **Africa's Talking sends POST to your webhook**
3. **Your server processes the message**
4. **Creates student record in MongoDB**
5. **Sends welcome SMS back to student**
6. **Student receives: "Welcome to Math Buddy! 🎓 What's your name?"**

## 🔧 Troubleshooting

**If webhooks aren't working:**
1. Check ngrok is running: `http://localhost:4040`
2. Check server is running: `http://localhost:3000`
3. Check server logs for incoming requests
4. Verify webhook URLs are exact in AT dashboard
5. Test with curl commands above

Your two-way SMS system is ready! 🎉