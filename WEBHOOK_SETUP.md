# 🔗 Africa's Talking Webhook Setup Guide

## Your Configuration Details

**Ngrok Tunnel:** `https://0aaa22e7a095.ngrok-free.app`
**SMS Webhook URL:** `https://0aaa22e7a095.ngrok-free.app/api/sms/webhook`
**Shortcode:** `23604`

## 📋 Setup Steps

### 1. **Start Your Server**
```bash
# In your terminal
npm run dev
```
Your server should be running on `http://localhost:3000`

### 2. **Keep Ngrok Running**
Make sure your ngrok tunnel is active and pointing to port 3000:
```bash
ngrok http 3000
```

### 3. **Configure Africa's Talking Webhook**

1. **Login to Africa's Talking Dashboard**
   - Go to: https://account.africastalking.com/
   - Login with your credentials

2. **Navigate to SMS Settings**
   - Go to: **SMS** → **Settings**
   - Or: **Apps** → **Your App** → **SMS**

3. **Set Delivery Reports URL**
   ```
   https://0aaa22e7a095.ngrok-free.app/api/sms/webhook
   ```

4. **Set Callback URL (for incoming SMS)**
   ```
   https://0aaa22e7a095.ngrok-free.app/api/sms/webhook
   ```

5. **HTTP Method:** `POST`

6. **Content Type:** `application/x-www-form-urlencoded`

### 4. **Test the Webhook**

**Option A: Send SMS to your shortcode**
- Text any message to: `23604`
- Your server should receive and process it

**Option B: Use Africa's Talking Test Console**
- Use their test interface to send messages
- Monitor your server logs for incoming requests

## 🧪 Testing Your Two-Way SMS

### Test Messages to Send to 23604:

1. **First Contact:**
   ```
   Hello
   ```
   Expected: Welcome message asking for name

2. **Name Response:**
   ```
   Alice
   ```
   Expected: Welcome message with first math question

3. **Math Answer:**
   ```
   7
   ```
   Expected: Feedback and next question

4. **Help Command:**
   ```
   help
   ```
   Expected: List of available commands

5. **Progress Check:**
   ```
   progress
   ```
   Expected: Your learning statistics

6. **Hint Request:**
   ```
   hint
   ```
   Expected: Helpful hint for current question

7. **Skip Question:**
   ```
   skip
   ```
   Expected: New question

## 📊 Monitor Your Server

Watch your server logs for:

```
SMS Request body: { from: '+254XXXXXXXXX', text: 'Hello' }
Incoming SMS: +254XXXXXXXXX Hello
📤 SMS SENT: Welcome to Math Buddy! 🎓 What's your name?
```

## 🔍 Troubleshooting

### Common Issues:

1. **Webhook Not Receiving Requests**
   - Check ngrok is still running
   - Verify webhook URL in Africa's Talking dashboard
   - Ensure server is running on port 3000

2. **401 Authentication Errors**
   - Verify your API key is correct
   - Check you're using sandbox mode properly

3. **Server Errors**
   - Check server logs for detailed error messages
   - Verify MongoDB connection
   - Check Gemini API key if using AI features

### Debug Commands:

```bash
# Check if your webhook is accessible
curl -X POST https://0aaa22e7a095.ngrok-free.app/api/sms/webhook \
  -H "Content-Type: application/json" \
  -d '{"from":"+254712345678","text":"test"}'

# Check ngrok status
curl http://localhost:4040/api/tunnels

# Test server health
curl https://0aaa22e7a095.ngrok-free.app/
```

## 🎯 What Happens When Someone Texts 23604

1. **Africa's Talking receives the SMS**
2. **Forwards it to your webhook:**
   ```
   POST https://0aaa22e7a095.ngrok-free.app/api/sms/webhook
   Content-Type: application/x-www-form-urlencoded
   
   from=+254XXXXXXXXX&text=Hello&to=23604&date=2025-09-25...
   ```

3. **Your server processes it:**
   - Creates/finds student in database
   - Processes the message (name collection, math answers, commands)
   - Generates AI response
   - Sends reply SMS back to user

4. **User receives your response** within seconds!

## 🚀 Ready to Go Live?

Once testing works with sandbox:

1. **Upgrade to Production Account**
2. **Get Production API Keys**  
3. **Update `.env` file** with production credentials
4. **Deploy to Production Server** (replace ngrok with permanent URL)
5. **Update Webhook URLs** in dashboard

Your two-way SMS math tutoring system is now ready! 🎓📱