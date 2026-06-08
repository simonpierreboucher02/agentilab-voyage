# Environment Variables

> Keep your Voyage key out of source code. The SDK and all examples read `VOYAGE_API_KEY` from the environment.

## The one variable that matters

| Variable | Purpose | Used by |
|----------|---------|---------|
| `VOYAGE_API_KEY` | Your `pa-` API key | Official SDK (auto), all examples in these docs |

## Set it for your shell session

```bash
export VOYAGE_API_KEY="pa-...your-key..."
```

This lasts until you close the terminal. To verify:

```bash
echo "${VOYAGE_API_KEY:0:3}"   # prints "pa-" if set
```

## Persist it across sessions

Add the export to your shell profile:

```bash
# zsh
echo 'export VOYAGE_API_KEY="pa-...your-key..."' >> ~/.zshrc && source ~/.zshrc

# bash
echo 'export VOYAGE_API_KEY="pa-...your-key..."' >> ~/.bashrc && source ~/.bashrc
```

## Use a `.env` file (project-local)

Create `.env` (and **add it to `.gitignore`**):

```ini
VOYAGE_API_KEY=pa-...your-key...
```

### Python — python-dotenv

```python
from dotenv import load_dotenv
load_dotenv()           # loads .env into os.environ

import voyageai
vo = voyageai.Client()  # now finds VOYAGE_API_KEY
```

### Node.js — dotenv

```javascript
import "dotenv/config"; // loads .env

const key = process.env.VOYAGE_API_KEY;
```

> **Warning:** Never commit `.env` or any file containing a real key. Add `.env` to `.gitignore` before your first commit.

## CI / production secrets

| Platform | Where to put it |
|----------|-----------------|
| GitHub Actions | Repository → Settings → Secrets → Actions |
| Vercel / Netlify | Project → Environment Variables |
| Docker | `-e VOYAGE_API_KEY=...` or a secrets mount |
| Kubernetes | A `Secret`, mounted as an env var |
| AWS / GCP | Secrets Manager / Secret Manager, injected at runtime |

## The .gitignore line

```gitignore
.env
.env.local
```

## Next steps

- [Authentication](02-authentication.md)
- [Pricing & free tier](05-pricing-and-free-tier.md)
- [Security & keys patterns](../05-production-patterns/01-cost-and-quantization.md)
