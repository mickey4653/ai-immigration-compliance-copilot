# 🛂 AI Immigration Compliance Copilot

An interactive, serverless AI-powered compliance assistant designed to help F-1 OPT and STEM OPT students understand and manage U.S. immigration timelines and risk scenarios.

**Built for the [AWS 10,000 AIdeas Competition](https://builder.aws.com/connect/events/10000aideas) using Kiro and AWS Free Tier services.**

---

## 🚀 Project Overview

Navigating OPT and STEM OPT compliance can be stressful and confusing. Missing key deadlines or mismanaging unemployment days can have serious consequences.

**AI Immigration Compliance Copilot** provides:

- 📅 **Timeline generation** for OPT/STEM OPT
- ⚠️ **Compliance risk analysis** (Low / Medium / High)
- 🔄 **Interactive scenario simulation** ("what if" experiments)
- 🤖 **AI Chat Assistant** powered by Amazon Bedrock (Claude 3 Haiku)
- 🗂 **Session persistence** via Amazon DynamoDB
- 📊 **Progress bars** showing OPT period and unemployment day usage
- 🔗 **Shareable URLs** to share scenarios with DSO or others
- 💿 **localStorage** to remember your last inputs across visits
- 📘 **Clear recommended actions** aligned with USCIS & DSO guidance

The system allows students to safely experiment with hypothetical changes (e.g., job loss, unemployment increases) and immediately see the impact on their immigration status.

---

## 🏗 Architecture

This application follows a modern serverless AWS architecture:

### Frontend
- **Hosted on Amazon S3 Static Website Hosting**
- Built with TypeScript
- Real-time UI updates

### Backend
- **AWS Lambda (Node.js 20.x)** - Executes compliance calculation logic:
  - Timeline computation
  - Unemployment tracking
  - Risk categorization
  - Recommended actions

### API Layer
- **Amazon API Gateway (REST API)**
  - 7 REST endpoints with CORS configuration:
    - `POST /timeline` - Generate OPT timelines
    - `POST /scenarios` - Analyze compliance scenarios
    - `POST /simulator` - Run interactive simulations
    - `GET /sessions/{sessionId}` - Retrieve saved sessions
    - `POST /ai/explain` - AI risk explanations
    - `POST /ai/chat` - What-if Q&A
    - `POST /ai/assist` - General compliance questions

### Data Persistence
- **Amazon DynamoDB**
  - Session storage with unique sessionId
  - 30-day automatic TTL cleanup
  - Stores timeline results, risk assessments, and user inputs

### AI Layer
- **Amazon Bedrock (Claude 3 Haiku)**
  - Natural language explanations of risk assessments
  - Conversational what-if Q&A
  - Safety guardrails to prevent legal advice
  - Educational disclaimers on all responses

### AI Workflow Support
- **Kiro**
  - Structured prompt orchestration
  - Compliance reasoning refinement
  - Guardrails for consistent outputs
  - Accelerated iteration and validation

---

## 🔁 Application Flow

1. User inputs OPT/STEM OPT scenario data
2. Frontend sends POST request to API Gateway
3. API Gateway invokes Lambda function
4. Lambda processes compliance logic
5. Risk level, timeline, and recommendations are returned
6. UI updates in real time

---

## 🧠 Core Modules

### 1️⃣ Timeline Generator
- Computes OPT/STEM OPT start and end dates
- Calculates grace periods
- Determines current status

### 2️⃣ Compliance Risk Analyzer
- Evaluates scenario constraints
- Categorizes risk (Low / Medium / High)
- Generates structured recommended actions

### 3️⃣ Scenario Simulator
- Maintains baseline state
- Allows parameter adjustments:
  - Job loss date
  - Unemployment days
  - OPT start date
- Triggers dynamic recalculation

### 4️⃣ AI Chat Assistant
- Conversational Q&A about OPT compliance
- Context-aware responses based on user's situation
- Safety guardrails prevent legal advice
- Example questions for quick testing

### 5️⃣ Session Persistence
- Unique sessionId per calculation
- 30-day storage in DynamoDB
- Retrieve previous sessions anytime

### 6️⃣ UX Enhancements
- **Progress bars** - Visual OPT period and unemployment day tracking with color coding
- **localStorage** - Form inputs saved locally, auto-restored on return visits
- **Shareable URLs** - Share scenario links with DSO or others, auto-loads on open

---

## 🛠 Tech Stack

| Category | Technology |
|----------|-----------|
| **Language** | TypeScript, Node.js |
| **Build Tool** | esbuild |
| **Frontend Hosting** | Amazon S3 Static Website |
| **Backend** | AWS Lambda (Node.js 20.x) |
| **API** | Amazon API Gateway |
| **Database** | Amazon DynamoDB |
| **AI** | Amazon Bedrock (Claude 3 Haiku) |
| **AI Orchestration** | Kiro |

---

## 🧪 Local Development

### Prerequisites
- Node.js 18+ and npm
- TypeScript
- AWS CLI (configured with IAM user credentials)

### Setup

```bash
# Install dependencies
npm install

# Install Lambda dependencies
cd lambda
npm install
cd ..
```

### Build Frontend

```bash
# Build all frontend files (Timeline + Simulator + AI Chat)
npm run build:frontend

# Or build individually:
npm run build:web          # Timeline Generator
npm run build:simulator    # Scenario Simulator
npm run build:ai-chat      # AI Chat Assistant
```

### Run Locally

```bash
# Serve all pages locally
npm run serve
```

Then open `http://localhost:3000` - API calls still hit AWS Lambda.

### Deploy to AWS S3

```bash
# Build and deploy everything to S3 in one command
npm run deploy:sync
```

This compiles all TypeScript and syncs the entire `public/` folder to S3.

> **Note:** Requires AWS CLI configured with IAM credentials that have S3 access.
> Run `aws configure` with your IAM user access keys before deploying.

### Deploy Commands Reference

| Command | What it does |
|---------|-------------|
| `npm run build:frontend` | Compile all TypeScript (no upload) |
| `npm run deploy:sync` | Build + sync everything to S3 |
| `npm run deploy:frontend` | Build + upload individual files to S3 |

---

## 🌎 Live Deployment

- **Frontend**: Deployed via Amazon S3 Static Website Hosting
- **Backend**: Runs on AWS Lambda, exposed through API Gateway

### Links
- 🌐 **Live Demo**: [ai-immigration-copilot-demo](http://ai-immigration-copilot-demo-2026.s3-website-us-east-1.amazonaws.com/index.html)
- 📝 **AWS Builder Center Article**: [AI Immigration Compliance Copilot Build Article](https://builder.aws.com/content/39oMe5UBwGbHEo5eV9gfjO3RQQi/aideas-ai-immigration-compliance-copilot)

---

## 📁 Project Structure

```
.
├── public/              # Frontend files
│   ├── index.html       # Timeline Generator page
│   ├── simulator.html   # Scenario Simulator page
│   ├── ai-chat.html     # AI Chat Assistant page
│   ├── app.ts           # Timeline UI logic
│   ├── simulator.ts     # Simulator UI logic
│   └── ai-chat.ts       # AI Chat UI logic
├── lambda/              # AWS Lambda backend
│   ├── handler.js       # Lambda entry points
│   ├── index.ts         # Timeline logic
│   ├── scenario-analyzer.ts
│   ├── simulator-engine.ts
│   ├── dynamodb-client.ts   # DynamoDB session storage
│   ├── handler-with-dynamodb.ts
│   ├── bedrock-client.ts    # Bedrock AI integration
│   └── ai-handler.ts        # AI Lambda handlers
├── src/                 # Shared TypeScript modules
│   ├── calculator.ts
│   ├── risk-classifier.ts
│   └── scenario-generator.ts
└── package.json
```

---

## 📚 Future Enhancements

Potential future extensions include:

- **Amazon EventBridge** for proactive compliance reminders (grace period alerts, OPT expiration warnings)
- **Amazon SNS/SES** for email notification delivery
- **Multi-turn AI conversations** with memory
- **Multi-language support** for international students
- **Mobile app** using AWS Amplify

---

## ⚠ Disclaimer

**This tool is for educational purposes only and does not constitute legal advice.**

Students should consult their Designated School Official (DSO) or qualified immigration attorney for official guidance on their specific immigration situation.

---

## 🏆 Competition Context

Submitted as part of the **AWS 10,000 AIdeas Competition**.

Community engagement (likes on the Builder Center article) determines advancement to the Top 300 semi-finalists.

**If you find this project helpful, please consider liking the article on AWS Builder Center!** 🙏

---

## 📄 License

MIT License - See [LICENSE](LICENSE) file for details

---

## 👤 Author

**Michael Ilerioluwa Adeniyi**
- GitHub: [@mickey4653](https://github.com/mickey4653)
- LinkedIn: [michaeliadeniyi](https://linkedin.com/in/michaeliadeniyi)

---

## 🙏 Acknowledgments

- Built with [Kiro](https://kiro.dev) - AI-powered development assistant
- AWS Free Tier services
- F-1 OPT and STEM OPT students who inspired this project

---

**⭐ If this project helps you, please give it a star on GitHub!**
