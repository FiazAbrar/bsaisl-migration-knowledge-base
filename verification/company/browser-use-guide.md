# Browser Use with OpenRouter and opencode: how to try it

Draft, 6 Dec 2026. For the team, to try an AI browser on register sites.

## The one rule

The AI browser never solves a CAPTCHA, and we never send a CAPTCHA to a solving service. When a CAPTCHA appears, it stops and a person solves it, or the run ends. This is the registers' rule, not ours: solving their CAPTCHA by program breaks their terms, and can get our server's address blocked for every worker. If a register gives us written permission for automated access, it will give us an API key or allow-list our server. We don't need to beat its CAPTCHA.

## What it is good for

- **Exploring a new register:** finding the JSON endpoint behind a search page, so we can write a fixed source file (as for Brunei and Cambodia).
- **Monthly repair runs:** "open this register, search the health-check company, tell me what changed".
- **Pages with no CAPTCHA that need a real browser** (Bulgaria, Sri Lanka, DIFC), once their terms allow it.
- **Staff checks with a person present:** the browser fills the form, pauses at the CAPTCHA, a person solves it, the browser reads the result. Staff use only, never the live bot.

It is not for live answers to workers: it is slow (many AI steps), costs money per step, and gives different results on different runs.

## The tools

- **Browser Use:** an open-source Python library. An AI model drives a real Chrome.
- **OpenRouter:** one API key for many AI models. Browser Use talks to it as if it were OpenAI.
- **opencode:** an open-source coding agent in the terminal. Use it to write and fix the Browser Use scripts, and later the fixed source files.

## Setup (Windows, PowerShell)

1. Install Python 3.12 and uv: `winget install astral-sh.uv`.
2. Make a folder outside this repo, for example `C:\bu-lab`, and open PowerShell there.
3. `uv venv`, then `uv pip install browser-use python-dotenv`, then install the browser as Browser Use's README says (the step has changed between versions).
4. Get an OpenRouter key at openrouter.ai (Keys page). Set a monthly spending limit on it.
5. Put the key in a `.env` file in that folder: `OPENROUTER_API_KEY=...`. Never commit it, never paste it in chat.
6. Install opencode: `npm i -g opencode-ai`, then `opencode auth login` and choose OpenRouter.

## A first script

Save as `explore.py` in `C:\bu-lab`:

```python
import asyncio, os
from dotenv import load_dotenv
from browser_use import Agent, ChatOpenAI

load_dotenv()
llm = ChatOpenAI(
    model="anthropic/claude-sonnet-5.5",  # any OpenRouter model id
    base_url="https://openrouter.ai/api/v1",
    api_key=os.environ["OPENROUTER_API_KEY"],
)

TASK = """
Open https://www.business.gov.om/ieasy/wp/en/ and find the commercial registration search.
Describe the form fields and what the search needs.
If you see a CAPTCHA, a "verify you are human" check or a login, STOP at once.
Do not try to solve it. Report what you saw and end.
"""

async def main():
    agent = Agent(task=TASK, llm=llm)
    result = await agent.run(max_steps=15)
    print(result.final_result())

asyncio.run(main())
```

Run it: `uv run explore.py`. You will see Chrome open and the steps in the terminal.

## With a person at the CAPTCHA

For a staff check, run with a visible browser and tell the agent to wait:

- Give the agent a custom action (Browser Use's "custom tools" in its docs) named `ask_human`, which prints a message and waits until the person presses Enter.
- In the task: "When a CAPTCHA appears, call ask_human and wait. A person will solve it. Then continue and read the result."
- The person solves the CAPTCHA in the open window and presses Enter.
- Never leave this running on a server, and never connect it to the bot.

## Using opencode with it

- Open opencode in `C:\bu-lab`. Ask: "Write a Browser Use script that opens <register URL>, searches <company number>, and prints the result table. Stop at any CAPTCHA."
- After an exploring run finds a JSON endpoint, ask opencode to draft a source file like `navigator-bot/src/checks/company/sources/kh-moc.ts`. Then bring it to this repo for review, terms check and tests (`verification/company/build-plan.md`, section 8).

## Costs

- Browser Use: free (open source). Its cloud version is paid; we don't need it.
- OpenRouter: pay per AI call. A 15-step run costs a few US cents to about USD 0.50, depending on the model. Set the key's limit.
- opencode: free; it uses the same OpenRouter key.

## Before using it on a register

1. Read the register's terms (as for every source). Record them in `captcha-inventory.md`.
2. Use one company number, a few times. No bulk runs.
3. Never type a worker's details. Company data only.
