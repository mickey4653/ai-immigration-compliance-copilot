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
  - Exposes Lambda via REST endpoints
  - Handles CORS configuration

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

---

## 🛠 Tech Stack

| Category | Technology |
|----------|-----------|
| **Language** | TypeScript, Node.js |
| **Build Tool** | esbuild |
| **Frontend Hosting** | Amazon S3 Static Website |
| **Backend** | AWS Lambda |
| **API** | Amazon API Gateway |
| **AI Orchestration** | Kiro |

---

## 🧪 Local Development

### Prerequisites
- Node.js 18+ and npm
- TypeScript

### Setup

```bash
# Install dependencies
npm install

# Install Lambda dependencies
cd lambda
npm install
cd ..
```

### Build

```bash
# Build timeline generator
npm run build:web

# Build scenario simulator
npm run build:simulator
```

### Run Locally

```bash
# Serve timeline generator
npm run dev

# Serve scenario simulator
npm run dev:simulator
```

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
│   ├── app.ts          # Timeline UI logic
│   └── simulator.ts    # Simulator UI logic
├── lambda/             # AWS Lambda backend
│   ├── handler.js      # Lambda entry points
│   ├── index.ts        # Timeline logic
│   ├── scenario-analyzer.ts
│   └── simulator-engine.ts
├── src/                # Shared TypeScript modules
│   ├── calculator.ts
│   ├── risk-classifier.ts
│   └── scenario-generator.ts
└── package.json
```

---

## 📚 Future Enhancements

Potential future extensions include:

- **Amazon DynamoDB** for timeline persistence
- **Amazon EventBridge** for compliance reminders
- **Amazon Bedrock** for natural-language compliance explanations
- **Amazon SNS/SES** for notification delivery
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
