> [!WARNING]
> **Work in progress.** Agent Office is built for one person's workflow — mine — and it changes fast as I iterate on it.
> Expect breaking changes between releases: keys that move, screens that get redrawn, features that come and go
> without notice. If it's close to what you want, fork or clone it and bend it into what you need it to be.

<div align="center">

*"Whatever you do, work heartily, as for the Lord and not for men."* — Colossians 3:23 (ESV)

# 🏢 Agent Office

**A 3D office your team shares with its coding agents.**

Before starting a worker, use **Build task brief** beside the prompt to organize a rough request
into a goal, examples, constraints and acceptance criteria. Review the editable preview and click
**Use brief**, then hire/send as usual. Choose **Manual** or **Draft with AI** (Claude Code or Codex
on the office server). Both modes work in 3D and Lite, preserve the original request, and start no
task worker while drafting. See [task briefs](docs/task-briefs.md).

The kitchen has a silver Samsung-style side-by-side fridge: **E** opens or closes both doors, and **C** takes a front-row glass Diet Coke bottle while open. See [fridge controls](docs/features.md).

Full-screen agents retain up to 3,000 lines in the office's searchable, saved terminal scrollback. See [how it works](docs/how-it-works.md) for persistence and search behavior.

Sit **Claude Code**, **Codex**, **OpenCode**, **Grok**, **Muse**, **DeepSeek Harness** and **Cursor** workers at desks, watch each one's terminal on the laptop in front of it,
and jump into any of them together. Every GitHub repo is a floor of the building.

[![Release](https://img.shields.io/github/v/release/sagardhande2942/agent-office-sd?style=flat-square&color=e8c547&label=release)](https://github.com/sagardhande2942/agent-office-sd/releases)
[![Build](https://img.shields.io/github/actions/workflow/status/sagardhande2942/agent-office-sd/release.yml?style=flat-square&label=build)](https://github.com/sagardhande2942/agent-office-sd/actions)
[![License](https://img.shields.io/badge/license-MIT-blue?style=flat-square)](LICENSE)
[![Platform](https://img.shields.io/badge/platform-macOS%20%7C%20Linux%20%7C%20Windows-lightgrey?style=flat-square)](#run-locally)
[![Built with TypeScript](https://img.shields.io/badge/built%20with-TypeScript-3178c6?style=flat-square)](https://www.typescriptlang.org)

[**Run locally**](#run-locally) · [**Deploy to AWS**](#deploy-to-aws-ec2) · [**Azure**](#deploy-to-azure) · [**Railway**](#deploy-to-railway) · [**Fly.io**](#deploy-to-flyio) · [**Dokploy**](#deploy-to-dokploy) · [**Coolify**](#deploy-to-coolify) · [**Any server**](#deploy-to-any-ubuntu-or-debian-server) · [**Add users**](#add-users) · [**Controls**](#controls) · [**Features**](docs/features.md) · [**How it works**](docs/how-it-works.md) · [**Ideas**](docs/ideas.md)

```sh
curl -fsSL https://raw.githubusercontent.com/sagardhande2942/agent-office-sd/main/install.sh | bash
```

</div>

---

## What it is

- **Renovation mode.** Open **Menu → Renovation mode** to rearrange desks (with their chairs, laptops and workers), lounge furniture, boards, screens, shelves, the kitchen, ceiling lamps, plants and rugs. Pick an object from the list or click it, then drag, rotate, scale or enter X/Height/Z values. Furniture may overlap. **Walk through furniture while renovating** is enabled by default; closing with ✕ or Esc restores collisions and mouse-look. Layouts save to the server and sync across the floor. Structural surfaces and activity fixtures remain fixed. See [renovation controls](docs/object-placement.md).

- **Parallel worlds.** Explore three implementations of one task: **🌀 Parallel worlds** launches isolated agents from the same commit, with distinct approaches and branches. Gates appear while a variant is starting, working, or waiting for input; completed results remain in the menu. Enter a glowing portal in the Office map's south aisle to inspect its working preview, compare all three, give feedback and select a winner for a PR. See [docs/parallel-worlds.md](docs/parallel-worlds.md) for preview tunnels, requirements and preservation behavior.

- **A floor per project.** Ride the elevator, pick one of your GitHub repos, and the office clones it (showing how far along it is) and opens a floor for it. Every worker, board and queue on that floor works in that checkout.
- **Workers at desks.** Walk up to an empty desk, press **E**, and pick Claude Code, Codex, OpenCode, Grok, Muse, DeepSeek Harness, Pi, Cursor, Antigravity or Kilo Code, each with its model and reasoning effort. The agent's live terminal shows on its laptop, and anyone can open it and type. A nearby desk's laptop screen and keyboard share the same interaction reach, so you can aim at either to open the terminal.
- **Talk instead of typing.** Hold **Ctrl+Space** (or the **🎤**) in a worker's terminal or a prompt box and say what you want: it's typed in for you to send. Your browser does the listening, so there's nothing to install.
- **A toy on every desk.** Every seat a coding agent can sit at — the desks, the back office's row and the bean bags — has a little spinning top, rubber duck or wind-up robot on it, and the toys take turns desk pod by desk pod so that no two seats standing near each other match. Each one answers the worker sitting at that seat: one mid-turn keeps its toy turning, one waiting on an answer shivers, and the merge gong winds the whole floor up at once. So you can see from across the room which desk needs you. A toy takes no key of its own, so the desk it stands on keeps every key it had.
- **You can't miss who needs you.** A worker that stops to ask you something lights a red beacon over its desk, puts a banner on your screen saying who and what for, and sounds an alarm. One that has finished jumps up and down and dings. Press **N** to go straight to the worker that has waited longest.
- **Agents that manage agents.** Every worker can list, hire, message and send home the others, through an `agent-office` MCP server (Claude Code, Codex, OpenCode) or the `office-workers` command. Ask one to "send everyone whose PR merged home" and it does, deleting their worktrees and branches unless they hold unpushed work. A worker that opens its pull request itself (`gh pr create`) shows it at its desk, and one the office missed can be told which is its own (`office-workers pr`).
- **A helper, when one is stuck.** Press **U** at a worker that's going in circles and a second agent walks over, stands at the desk with a laptop, re-reads the failure the first one can't see past, tells the worker what it found, and goes home. It works in that worker's own checkout and cannot edit, commit or open a pull request: the work never moves off the worker you're helping. The same shared walk starts when another agent requests help through `office-workers helper`, and refreshing a local floor restores its active helpers.
- **From your phone, too.** `/lite` is the Lite dashboard: every worker and what it's waiting on, its terminal with the keys a phone keyboard lacks, and the boards. The 3D office offers it on a phone or a slow computer. In Lite, tap 🏠 on a worker card and confirm **Send home** to free the desk. Choose **Keep both** to retain a worktree and branch.
- **GitHub or Bitbucket on the walls.** Issues and pull requests hang on cork boards, for the repository the checkout's `origin` points at (your own, for a fork). Hand an issue to a worker, queue tasks, give a worker its own git worktree (the default when hiring) and open its PR with one key (if one gets deleted behind the office's back, the worker waits at its desk until you rebuild it). One task can span several projects: the worker gets a worktree of each, and a PR in each that links the others.
- **Tracked worker communication.** Agents can queue requests, reply with branch/commit/file context, and acknowledge responses through persistent inboxes. Watch the exchanges in the CLI messages panel, `/lite` Messages, or the 3D menu. Workers read their inboxes between tasks; messages do not interrupt terminals. See [docs/communications.md](docs/communications.md).
- **Knowledge Tree & shift handovers.** Every worker and worktree shares one live floor-wide Markdown knowledge tree through authenticated index/read/search/write tools. Task prompts include verified summaries; curator proposals appear immediately as `needs-verification` without entering prompts until approved, while `[Knowledge]` PRs provide durable review and synchronization. The shelf beside the basketball hoop on the west wall shows the tree, lifecycle badges, edits and local handovers. See [Knowledge](docs/knowledge.md) and [architecture](docs/knowledge-architecture.md).
- **Meeting spaces:** switch among persistent named spaces inside the same physical room on local and remote floors. Each has its own agent meeting, worktree, notes, output and history; other spaces continue working while you switch. Creating a space hires nobody. The N waiting shortcut counts only the selected space and ordinary floor workers. Open the Reality Anchor through the meeting window or room device to preview another meeting and cross through its portal, or use Instant switch. See [Meeting spaces](docs/meeting-spaces.md).
- **Meeting messages:** review round-linked requests inside the meeting room, resolve outstanding handoffs before completion, or finish anyway with a recorded override. Communication snapshots stay with the saved meeting notes.
- **A manager that keeps an eye on the floor.** A **🧭 Manager agent** stands by the boards where the other board agents are, and reads the floor for itself: every worker with its task, status, pull request and what is blocking it (waiting on an answer, stalled, failed, out of desks), every queued task with the agent and model it runs on and whether its pull request and its checks verify it. It queues work with an agent and model you choose, holds a task back until another finishes, requeues what didn't land, and never calls anything done on a worker's say-so. Merging a pull request, deleting unfinished work and stopping anything in flight stay your decision: it asks. `office-workers status` prints the same report for you. Pick the agent it runs on in its kiosk window, like any other hire. The Issues, PR, Queue and Manager bots show their avatars at their kiosks from the first frame, including after returning to a hidden tab.
- **Together.** Voice, chat, a lounge TV that plays whatever video you paste a link to (or shows whoever's screen sharing) for everyone on the floor at once, a dance floor with disco lights in front of it that each person can put out from the TV window, and a shared whiteboard. There's a switch on the wall by that TV: throw it and the office's lights go down for the film.
- **A green, cosy office.** Plants everywhere you look: floor palms and a fiddle-leaf fig, peace lilies, pothos trailing off the desks and out of baskets hung from the ceiling, little pots on every window sill, herbs in the kitchen and window boxes along the balcony rail — with wood, wicker, terracotta and a warm floor lamp by the lounge.
- **You need looking after too.** Your energy and stress meters under the project name run down over fifty minutes and an hour and a quarter: your legs get heavy as the energy goes and your hands shake when you're wound up. A cup from the coffee machine in the kitchen puts the energy back, and so does a bottle of Diet Coke off the fridge's shelf (**C**, with the fridge open); a drink from the rooftop bar takes the stress off. Run either right out and you keel over on the floor and come round outside the building with both meters full. Bang the office gong and every bot on the floor gathers to dance a **🪕 Fugdi** together: rings of clapping, whirling dancers, and a turn together to finish.
- **Other maps.** Turn the whole building into a castle: sit on a throne of iron blades while your workers line up before you when they're done, send new ones off through the Hand of the King, and watch their beards grow long and grey as they toil. Send one home and the Kingsguard runs up from the dungeon, marches it down the stairs and throws it in a cell, where it starves, dies and rots down to a skeleton. Or into a space station in orbit, the Earth turning outside its windows: you run it from the captain’s chair on the bridge, and a worker sent home is marched to the airlock and blown out into space, to drift off past the observation windows with everyone who went before it. Or turn it into **🌃 Night City**: a rain-slick neon concourse of holographic billboards, vending machines and LED strips, console benches under a steel gantry, the city towers and rain beyond the glass, and a terrace over the street you can walk out onto. Or make a map of your own, with its own way of seeing workers off in JSON ([docs/maps.md](docs/maps.md)).

There's a lot more (a rooftop bar, an office dog, an arcade, a fridge stocked with Diet Coke and ice creams, supercars in the garage to drive round a scenic loop past a farm, pines, mountains and a beach): see [docs/features.md](docs/features.md).

## Requirements

On the machine that runs the office:

- **Node.js 20+**
- At least one agent CLI, signed in as the user that runs the office: **Claude Code** (`claude`), **Codex** (`codex`), **OpenCode** (`opencode`), **Grok** (`grok`), **Muse** (`muse`), **DeepSeek Harness** (`dsh`), **Pi** (`pi`, 0.87.1+), the **Cursor** CLI (`cursor-agent`), **Antigravity CLI** (`agy`) or **Kilo Code** (`kilo`). With [accounts](#add-users), everyone can sign in to their own Claude from the office instead.
- **git**, and a forge CLI for cloning repos and the issue and PR boards: the **GitHub CLI** (`gh auth login`) for GitHub projects, or the [Bitbucket CLI](https://bitbucket-cli.paulvanderlei.com) (`bb`, `npm install -g @pilatos/bitbucket-cli`) for Bitbucket ones. Each floor works out which one from its own remote, so you can use GitHub, Bitbucket or both. Two different tools answer to `bb`: if the one on your machine is [Atlassian's own Bitbucket CLI](https://bitbucket.org/atlassianls/bitbucket-cli) rather than the one above, the office says so by name instead of failing with `unknown flag: --json`.

## Run locally

Install the latest release and start the office:

```bash
curl -fsSL https://raw.githubusercontent.com/sagardhande2942/agent-office-sd/main/install.sh | bash
```

On Windows, in PowerShell:

```powershell
irm https://raw.githubusercontent.com/sagardhande2942/agent-office-sd/main/install.ps1 | iex
```

This puts an `agent-office` command on your PATH, so next time just run `agent-office`. Run the install line again to update. The installer's settings (a particular release, install without starting) are listed at the top of [`install.sh`](install.sh) and [`install.ps1`](install.ps1).

The first time it starts, it walks you through setting up, right in the terminal:

1. **Where to clone your projects.** It suggests a code folder you already have (`~/Workspace`, `~/code`…), else `~/agent-office`. Each project goes in `<folder>/<owner>/<repo>`.
2. **GitHub and Bitbucket.** For each one whose CLI is installed but not signed in, it offers to run the sign-in for you. Either one is enough to go on; the projects it offers are the ones that login can see. On Bitbucket, `bb auth login` also records the workspace to work in by default, which is how the office lists a personal workspace's repositories — those can't be reached by naming the workspace, since a personal workspace's slug is usually not your username.
3. **Your first project.** Pick one of your repos by number, or type `owner/name`, and the office clones it as the first floor.

Press Enter to skip a step: the elevator in the office asks for your first project too. Then the office opens in your browser, **already signed in**, with a link that works once. The terminal also prints the office password, for signing in from another browser (it's saved in `~/agent-office/.agent-office/config.json`).

Walk to an empty desk, press **E** and hire a worker.

Common options:

```bash
agent-office ~/code/my-project              # use a project you already have as the first floor
agent-office --password 'correct horse'     # choose the password
agent-office --port 4700
agent-office --agent pi                     # default agent: claude, codex, opencode, grok, muse, dsh, pi, cursor-agent or agy
agent-office --no-open                      # print the sign-in link instead of opening a browser
agent-office tui                            # join the running office from your terminal
agent-office setup                          # the first-start walkthrough again (office stopped)
```

For a terminal-only client, start `agent-office /path/to/project --no-open` in one terminal and leave it running; join with `agent-office tui` in a second terminal. Use the password printed at server startup. From a source checkout, run `npm ci` and `npm run build`, then use `node bin/agent-office.js` in place of `agent-office` for both commands. The TUI connects to the server; it does not start one. Both processes must use the same build for feature commands. Press `?` for help, or `:` once and type `hire codex Fix the failing tests`. See [docs/cli.md](docs/cli.md) for the full walkthrough and [cmd.txt](cmd.txt) for copyable commands.

The terminal dashboard and attached worker view repaint changed rows and skip identical frames, so live updates do not repeatedly clear the screen.

The terminal dashboard and attached worker view repaint changed rows and skip identical frames, so live updates do not repeatedly clear the screen.

The plant beside the basketball uses an animated peace lily in the 266 KB `src/client/models/basketball-plant.glb`. Its idle animation loops continuously. Replace that file and rebuild to change this single plant; Draco-compressed GLBs use a locally bundled decoder. See [custom plant models](docs/features.md#custom-plant-model).

Every option is in [docs/configuration.md](docs/configuration.md). Choosing models and providers per worker is in [docs/agents.md](docs/agents.md).

To run it from a clone instead:

```bash
git clone https://github.com/sagardhande2942/agent-office-sd && cd agent-office-sd
npm install          # also builds the client and server
npm install -g .     # puts `agent-office` on your PATH
agent-office
```

> Only your computer can reach the office: it listens on `127.0.0.1`. `--host 0.0.0.0` lets your network in, but over plain http, where voice and screen sharing don't work. To share the office with a team, put it on a server: [AWS](#deploy-to-aws-ec2), [Azure](#deploy-to-azure), [Railway](#deploy-to-railway), [Fly.io](#deploy-to-flyio), [Dokploy](#deploy-to-dokploy), [Coolify](#deploy-to-coolify) or [any Ubuntu or Debian machine](#deploy-to-any-ubuntu-or-debian-server).

## Deploy to AWS (EC2)

One script, using only the AWS CLI. You need the **AWS CLI signed in** (`aws configure` or `aws sso login`), `ssh`, `curl` and a clone of this repo:

```bash
git clone https://github.com/sagardhande2942/agent-office-sd && cd agent-office-sd
deploy/aws.sh up --project your-org/your-repo --claude-token "$(claude setup-token)"
```

In about two minutes, `up`:

1. Launches a **t3.xlarge** (4 vCPU, 16 GiB) Ubuntu 24.04 instance with a 50 GiB disk and a fixed Elastic IP.
2. Creates a security group that opens **only SSH, only to your IP**. The office listens on `127.0.0.1:4600` on the machine and is never on the internet. Everyone reaches it through an SSH tunnel, so there are no certificates to manage, and voice and screen sharing work.
3. Runs [`deploy/provision.sh`](deploy/provision.sh) on it: Node 22, git, the GitHub CLI, the Bitbucket CLI, Claude Code and the office, under systemd, so it comes back after a crash or reboot and workers keep running through a restart.
4. Opens a tunnel and your browser at http://localhost:4600. **The first page shows the office password once. Write it down.**

`--project` is optional: it clones that repo as the first floor. Leave it out and pick projects in the elevator.

**Signing in the agents.** `--claude-token` uses your Claude subscription; `--anthropic-api-key <key>` uses an API key instead. Leave both out and run `/login` in the first worker's terminal. Codex and OpenCode aren't installed by the script: `deploy/aws.sh ssh` and install them yourself.

**GitHub.** Your local `gh auth token` is copied to the machine so the office can clone private repos, show the boards and push PRs. Anyone in the office can use it, so pass `--github-token <fine-grained token>` or `--no-github-token` to limit that. Bitbucket is signed in separately, by hand on the machine (`bb auth login`), and the same `--github-token` / `--no-github-token` switches cover it.

**On Tailscale, no tunnels.** If your team uses [Tailscale](https://tailscale.com), add `--tailscale`:

```bash
deploy/aws.sh up --tailscale --project your-org/your-repo --claude-token "$(claude setup-token)"
```

The machine joins your tailnet, and Tailscale Serve puts the office on `https://agent-office.<your-tailnet>.ts.net` with a real certificate. Anyone on your tailnet just opens that link: no terminal to keep open, no SSH keys, no IPs to allow, and voice and screen sharing work. `up` opens Tailscale's page to add the machine (or pass `--tailscale-auth-key tskey-auth-…`) and, the first time, the page that turns on HTTPS for your tailnet. SSH stays open to your IP only, for `deploy/aws.sh` itself. More in [docs/aws.md](docs/aws.md#tailscale).

Day to day:

```bash
deploy/aws.sh open                # tunnel + open the office (Ctrl-C closes the tunnel)
deploy/aws.sh status              # machine, address, is the office up, who's invited
deploy/aws.sh logs                # follow the office's logs
deploy/aws.sh ssh                 # a shell on the machine
deploy/aws.sh update              # install the latest agent-office and restart
deploy/aws.sh resize t3.2xlarge   # bigger or smaller machine, same address
deploy/aws.sh pause               # stop the machine; only the disk and IP are billed
deploy/aws.sh resume              # start it again and open it
deploy/aws.sh destroy             # delete everything it created (asks first)
```

You can also upgrade from inside the office: **☰ → ⬆️ Upgrade the office**. Other flags (`--region`, `--instance-type`, `--disk`, `--name` for several offices) are in `deploy/aws.sh help`, and the details are in [docs/aws.md](docs/aws.md).

**The workers' dev servers, on your computer.** The office runs on the server, so a worker's `npm run dev` listens there. Run this on your own computer and leave it running, and every web server a worker starts opens on the same port on yours, by itself (`http://localhost:5173` is the worker's), and closes when the worker stops it:

```bash
agent-office tunnel                       # while `deploy/aws.sh open` (or a teammate's ssh command) is running
agent-office tunnel office@203.0.113.7    # or by itself: it opens the tunnel to the office too
```

Ctrl-C closes the forwarded ports and their active connections, including hot-reload WebSockets. It works with every way of running the office on a server, and needs the `agent-office` command on your computer: [docs/tunnel.md](docs/tunnel.md).

## Deploy to Azure

The same thing on an Azure VM, using only the Azure CLI. You need the **Azure CLI signed in** (`az login`), `ssh`, `curl` and a clone of this repo:

```bash
git clone https://github.com/sagardhande2942/agent-office-sd && cd agent-office-sd
deploy/azure.sh up --project your-org/your-repo --claude-token "$(claude setup-token)"
```

`up` puts everything in a resource group of its own, `agent-office`, and launches a **Standard_D4as_v5** VM (4 vCPU and 16 GiB, like the t3.xlarge on AWS, at about the same price) with Ubuntu 24.04, a 64 GiB Premium SSD and a static IP. Its firewall opens **only SSH, only to your IP**. Then it runs the same [`deploy/provision.sh`](deploy/provision.sh) and opens the office through an SSH tunnel at http://localhost:4600. **The first page shows the office password once. Write it down.**

Every command from the AWS script works the same, with `deploy/azure.sh` in its place: `open`, `status`, `logs`, `ssh`, `update`, `invite`, `allow`, `service`, `resize Standard_D8as_v5`, `pause` (deallocates the VM, so only the disk and IP are billed), `resume` and `destroy` (deletes the resource group). One more, `connect`, lets a second computer manage the office. `--location` picks the region (default: your `az` default location, else `eastus`), `--subscription` the subscription and `--size` the VM size. The details are in [docs/azure.md](docs/azure.md).

## Deploy to Railway

No machine to look after: one script, using the Railway CLI. You need the **Railway CLI 5 or newer, logged in** (`railway login`), `ssh`, `curl`, Node.js and a clone of this repo:

```bash
git clone https://github.com/sagardhande2942/agent-office-sd && cd agent-office-sd
deploy/railway.sh up --claude-token "$(claude setup-token)"
```

In about five minutes, `up`:

1. Creates a Railway project with one service, built from this checkout with [`deploy/container/Dockerfile`](deploy/container/Dockerfile): Node 22, git, the GitHub CLI and sshd, with Claude Code installed on first start.
2. Adds a **volume on `/data`** for everything the office keeps: the password, accounts, floors and settings, the projects, Claude's and GitHub's sign-ins, teammates' keys and the SSH host key. Restarts and redeploys replace the container, never the volume.
3. Puts Railway's **TCP proxy** in front of the container's SSH, and nothing else. The office listens on `127.0.0.1:4600` inside the container and has no public URL: everyone reaches it through an SSH tunnel, as on AWS.
4. Opens a tunnel and your browser at http://localhost:4600. **The first page shows the office password once. Write it down.**

The agents and GitHub sign in as on AWS: `--claude-token`, `--anthropic-api-key`, `--github-token` or `--no-github-token`.

```bash
deploy/railway.sh open              # tunnel + open the office (Ctrl-C closes the tunnel)
deploy/railway.sh status            # deployment, SSH address, volume, is the office up, who's invited
deploy/railway.sh invite octocat    # let a teammate tunnel in with their GitHub SSH keys
deploy/railway.sh logs              # follow the office's logs (ssh: a shell in the container)
deploy/railway.sh update            # build this checkout again and redeploy it
deploy/railway.sh destroy           # delete the project and its volume (asks first)
```

The details, and what's on the volume, are in [docs/railway.md](docs/railway.md).

## Deploy to Fly.io

The same container on a [Fly.io](https://fly.io) machine, using flyctl. You need **flyctl logged in** (`fly auth login`), `ssh`, `curl`, Node.js and a clone of this repo:

```bash
git clone https://github.com/sagardhande2942/agent-office-sd && cd agent-office-sd
deploy/fly.sh up --claude-token "$(claude setup-token)"
```

In a few minutes, `up`:

1. Creates a Fly app with one machine, a `shared-cpu-4x` with 8 GB in the region nearest you, built from this checkout with the same [`deploy/container/Dockerfile`](deploy/container/Dockerfile) as on Railway.
2. Adds a **volume on `/data`** for everything the office keeps, so restarts, redeploys and resizes lose none of it.
3. Gives the app a **dedicated IPv4 address** with SSH on a random port, and nothing else. The office listens on `127.0.0.1:4600` inside the machine and has no public URL: everyone reaches it through an SSH tunnel, as on AWS.
4. Opens a tunnel and your browser at http://localhost:4600. **The first page shows the office password once. Write it down.**

The agents and GitHub sign in as on AWS: `--claude-token`, `--anthropic-api-key`, `--github-token` or `--no-github-token`.

```bash
deploy/fly.sh open                    # tunnel + open the office (Ctrl-C closes the tunnel)
deploy/fly.sh status                  # machine, SSH address, volume, is the office up, who's invited
deploy/fly.sh invite octocat          # let a teammate tunnel in with their GitHub SSH keys
deploy/fly.sh logs                    # follow the office's logs (ssh: a shell in the machine)
deploy/fly.sh update                  # build this checkout again and redeploy it
deploy/fly.sh resize performance-2x   # another machine size, same address and volume
deploy/fly.sh pause                   # stop the machine (resume starts it again)
deploy/fly.sh destroy                 # delete the app and its volume (asks first)
```

`--region`, `--org`, `--vm-size`, `--memory`, `--disk` and `--name` (for several offices) are in `deploy/fly.sh help`. The details, and what's on the volume, are in [docs/fly.md](docs/fly.md).

## Deploy to Dokploy

Already run a [Dokploy](https://dokploy.com) server? One script puts the office on it, through Dokploy's API. You need an **API key** (Dokploy: **Settings → Profile → API/CLI Keys**, with rate limiting off), `ssh`, `curl`, `git`, Node.js and a clone of this repo:

```bash
git clone https://github.com/sagardhande2942/agent-office-sd && cd agent-office-sd
export DOKPLOY_API_KEY=<your key>
deploy/dokploy.sh up --url https://dokploy.example.com --claude-token "$(claude setup-token)"
```

In about five minutes, `up`:

1. Creates a Dokploy project with one application, and uploads this checkout for Dokploy to build with [`deploy/container/Dockerfile`](deploy/container/Dockerfile), the same image as on Railway.
2. Mounts a **Docker volume on `/data`** for everything the office keeps. Deploys and restarts replace the container, never the volume.
3. Publishes the container's SSH on **port 2222 of the server** (`--ssh-port` picks another), and nothing else: no domain, and the office listens on `127.0.0.1:4600` inside the container. Everyone reaches it through an SSH tunnel, as on AWS. A firewall in front of the server has to let that port through.
4. Opens a tunnel and your browser at http://localhost:4600. **The first page shows the office password once. Write it down.**

The agents and GitHub sign in as on AWS: `--claude-token`, `--anthropic-api-key`, `--github-token` or `--no-github-token`. `--server <name>` runs it on one of Dokploy's remote servers.

```bash
deploy/dokploy.sh open              # tunnel + open the office (Ctrl-C closes the tunnel)
deploy/dokploy.sh status            # its page in Dokploy, last deployment, SSH address, who's invited
deploy/dokploy.sh invite octocat    # let a teammate tunnel in with their GitHub SSH keys
deploy/dokploy.sh logs              # follow the office's logs (ssh: a shell in the container)
deploy/dokploy.sh update            # upload this checkout again, build it and redeploy it
deploy/dokploy.sh destroy           # delete the application and its volume (asks first)
```

The details, and what's on the volume, are in [docs/dokploy.md](docs/dokploy.md).

## Deploy to Coolify

Already run a [Coolify](https://coolify.io) server? One script puts the office on it, through Coolify's API. You need **API Access** turned on (Coolify: **Settings → Configuration → Advanced**), an **API token** with read, write and deploy (**Keys & Tokens → API tokens**), `ssh`, `curl`, `git`, Node.js and a clone of this repo. Coolify builds from git, so the commit you deploy has to be pushed to a public repository: by default, the upstream of your branch.

```bash
git clone https://github.com/sagardhande2942/agent-office-sd && cd agent-office-sd
export COOLIFY_API_TOKEN=<your token>
deploy/coolify.sh up --url https://coolify.example.com --claude-token "$(claude setup-token)"
```

In about five minutes, `up`:

1. Checks that this checkout's HEAD is on its upstream branch (or on `--repo` and `--branch`), and tells you what to push if it isn't.
2. Creates a Coolify project with one application, and has Coolify build that commit with [`deploy/container/Dockerfile`](deploy/container/Dockerfile), the same image as on Railway.
3. Mounts a **Docker volume on `/data`** for everything the office keeps. Deploys and restarts replace the container, never the volume.
4. Publishes the container's SSH on **port 2222 of the server** (`--ssh-port` picks another), and nothing else: no domain, and the office listens on `127.0.0.1:4600` inside the container. Everyone reaches it through an SSH tunnel, as on AWS. A firewall in front of the server has to let that port through.
5. Opens a tunnel and your browser at http://localhost:4600. **The first page shows the office password once. Write it down.**

The agents and GitHub sign in as on AWS: `--claude-token`, `--anthropic-api-key`, `--github-token` or `--no-github-token`. `--server <name>` picks one of Coolify's servers when it has more than one.

```bash
deploy/coolify.sh open              # tunnel + open the office (Ctrl-C closes the tunnel)
deploy/coolify.sh status            # its page in Coolify, last deployment, SSH address, who's invited
deploy/coolify.sh invite octocat    # let a teammate tunnel in with their GitHub SSH keys
deploy/coolify.sh logs              # follow the office's logs (ssh: a shell in the container)
deploy/coolify.sh update            # build this checkout's HEAD (pushed) and redeploy it
deploy/coolify.sh destroy           # delete the application and its volume (asks first)
```

The details, what's on the volume, and troubleshooting are in [docs/coolify.md](docs/coolify.md).

## Deploy to any Ubuntu or Debian server

Another cloud, or your own machine? Run one line on the server, as root or as a user with sudo:

```bash
curl -fsSL https://raw.githubusercontent.com/sagardhande2942/agent-office-sd/main/deploy/provision.sh | bash
```

It installs Node 22, git, the GitHub CLI, Claude Code and the office as a systemd service. Run as root, it creates an `agentoffice` user to run the office, so workers never run as root. The office listens on `127.0.0.1:4600` only, and the script ends by printing the SSH tunnel command and a link that shows the office password once. Run the same line again to update.

For HTTPS on your own domain, point a DNS record at the server and add `bash -s -- --domain office.example.com`: it sets up Caddy, which gets the certificate by itself. To put it on your Tailscale network instead, add `bash -s -- --tailscale`. The details, and setting it up by hand behind Caddy or nginx, are in [docs/self-hosting.md](docs/self-hosting.md).

## Add users

Everyone gets their own account, so their name is on their character, in chat and on every terminal they type into.

**1. On a server, let them in first.** On a [Tailscale](docs/aws.md#tailscale) office, everyone on your tailnet can already open it. For someone who isn't, share the machine with them from Tailscale's Machines page: **☰ → 👥 Invite teammates** says how. Skip to step 2.

Otherwise the office is only reachable through an SSH tunnel, so a teammate needs their SSH key on the machine. In the office, open **☰ → 👥 Invite teammates** and type their GitHub username. On AWS, Railway, Fly.io, Dokploy or Coolify you can also do it from your terminal:

```bash
deploy/aws.sh invite octocat        # installs the keys from github.com/octocat.keys
deploy/aws.sh allow 203.0.113.7     # their IP ("allow anywhere" opens SSH to every IP)
deploy/railway.sh invite octocat    # on Railway, SSH answers every IP already
deploy/fly.sh invite octocat        # and on Fly.io
deploy/dokploy.sh invite octocat    # and on Dokploy
deploy/coolify.sh invite octocat    # and on Coolify
```

It prints the command to send them. They leave it running and open http://localhost:4600:

```
ssh -L 4600:localhost:4600 office@<your-office-ip>
```

(On Railway and Fly.io the address carries a port of its own, like `ssh://office@zephyr.proxy.rlwy.net:17738`. On Dokploy and Coolify it's the server's SSH port for the office: `ssh://office@203.0.113.7:2222`.)

Their key logs in as a locked-down `office` user that can only forward to the office port: no shell, no other ports. Running the office on your own computer, or on your own domain over HTTPS? Skip this step.

A teammate with the `agent-office` command on their computer can run `agent-office tunnel office@<your-office-ip>` instead of the `ssh` line: it opens the same tunnel, and every web server a worker starts opens on their computer too ([docs/tunnel.md](docs/tunnel.md)).

**2. Make them an account.** Open **☰ → 🔑 Accounts** and make an invite link. Name it (or let them pick) and make them a *Member* or an *Admin*. The link works once, for 7 days, and they choose their own password. Make one for yourself too, as an admin.

The same works from a terminal on the office's machine, even while it runs:

```bash
agent-office accounts                      # accounts and open invites
agent-office accounts invite ada --admin   # prints a single-use /join#… link
agent-office accounts role ada member
agent-office accounts revoke ada           # signed out within seconds
```

On the EC2 machine, run it through `deploy/aws.sh ssh` (on Azure, `deploy/azure.sh ssh`):

```bash
deploy/aws.sh ssh 'node /opt/agent-office/bin/agent-office.js accounts invite ada --dir "$(cat /etc/agent-office/home)"'
deploy/railway.sh ssh 'node /opt/agent-office/bin/agent-office.js accounts invite ada'   # on Railway
deploy/fly.sh ssh 'node /opt/agent-office/bin/agent-office.js accounts invite ada'       # on Fly.io
deploy/dokploy.sh ssh 'node /opt/agent-office/bin/agent-office.js accounts invite ada'   # on Dokploy
deploy/coolify.sh ssh 'node /opt/agent-office/bin/agent-office.js accounts invite ada'   # on Coolify
```

**Their own Claude and code host.** With accounts, everyone's workers run on their own Claude plan, and the office acts on their code host as them: comments, merges, pushes and pull requests show up under their name. The first time someone comes in, **🔐 Your sign-ins** opens (it's in the **☰** menu too). *Sign in with Claude* gives them Claude's sign-in page and takes back the code it shows. *Sign in with GitHub* shows a one-time code for github.com/login/device. Bitbucket has no such page to hand out, so that card takes a pasted Atlassian API token — type it as `myusername ATBB…`. They can paste a token from `claude setup-token` or a GitHub token instead too. A 🐚 shell they open at a desk runs as them, so `claude auth login`, `gh auth login` and `bb auth login` typed there work as well. Admins can use the office machine's own sign-ins instead. Each account's sign-ins live in `.agent-office/homes/<account>/`, and revoking the account deletes them. The sign-in that matters on a floor is the one for that floor's host, so someone signed in to GitHub is asked for their Bitbucket sign-in when they go to a Bitbucket floor. The boards are read with the machine's own CLI, so that account needs read access to the repos. Running it just for yourself, with no accounts, none of this applies.

**3. Turn off the shared password.** Until you do, anyone who knows the office password can get in, as an admin. Once everyone has an account, switch it off in **🔑 Accounts** (signed in with your own admin account), or `agent-office accounts password off`.

**Removing someone.** Revoke their account in **🔑 Accounts** (or `agent-office accounts revoke <name>`), and on a server also remove them in **👥 Invite teammates** (on AWS, `deploy/aws.sh uninvite <name>`; on Railway, `deploy/railway.sh uninvite <name>`; on Fly.io, `deploy/fly.sh uninvite <name>`; on Dokploy, `deploy/dokploy.sh uninvite <name>`; on Coolify, `deploy/coolify.sh uninvite <name>`) to take away their SSH keys and drop open tunnels (other teammates just reconnect). If the shared password is still on, change it with `deploy/aws.sh reset-password` (or `deploy/railway.sh reset-password`, `deploy/fly.sh reset-password`, `deploy/dokploy.sh reset-password` or `deploy/coolify.sh reset-password`).

## Additional office features

### Helpers

Helpers can assist agent and shell workers, in their own worktree or the shared project checkout. Shell workers receive the findings in office chat; reports are never typed into bash as commands.

Helpers display their current status and activity above their heads, including when their agent needs input or is offline. Open the helper’s terminal to inspect its actual output.

Helper findings appear both in the host worker’s inbox and in its terminal window. The worker can read and acknowledge the inbox report at a tool checkpoint during its current task; acknowledgment clears the manual delivery card. You can also choose **Interrupt and deliver report** (or **Deliver report** when idle). Successful terminal delivery completes the inbox report and clears the card, preventing duplicate delivery through the other path. If stopping fails, the report remains available. Handling a report does not confirm that its findings were fixed. Shell reports remain in office chat.

At a regular worker’s desk, press U or click **U — Bring a helper** to open the helper dialog. This works for shell and agent workers with or without a separate worktree.

Helpers carry a laptop showing their own terminal. Aim at the helper or its laptop and press **E**, or click **Open helper terminal** in the hint. You can also open the helper by name in the Workers list. **Needs you** means its agent is waiting: answer the question or approve/reject the permission request inside that helper’s terminal. Close it with Esc or ✕ to return to the office.

Sending a worker home also stops and removes its helper before cleaning up the worker’s checkout. Sending only the helper home leaves the host worker and its worktree intact.

### Planning and completion

Use **Compare plans** to seat up to five independent models and one reviewer at a separate table. Candidates submit detailed plans against the same requirements and fixed rubric. The reviewer explains acceptance and rejection, the server selects the highest-rated eligible plan, cleans up the rejected workers, and starts the winner in a fresh implementation conversation. Available in 3D, lite and the terminal dashboard; candidates and reviewers can use Claude Code, OpenCode 1.x, Codex, Grok, Muse Code, DeepSeek Harness, Pi, Cursor, Antigravity or Kilo Code on local Git floors using the Office map. OpenCode planning uses its built-in Plan agent with the office read/plan-tool guard for Zen compatibility; provider-side free-model errors may still require another authorized model. Codex planning tools are preapproved for each role while its checkout stays read-only. See [plan comparison](docs/plan-comparison.md).

On a FactForge floor, use **Master / Workers → Reel Production → New Reel** to start with an idea. The master plans a storyboard, Office assigns shots to available Codex profiles, and the master assembles a preview for human review. See [automatic reel production](docs/master-workers.md#new-reel).

For an existing FactForge reel, open **Master / Workers → Reel Production** to assign [Codex profiles to shots and an editor](docs/master-workers.md#reel-production). Each dropdown checks local sign-ins and displays remaining Codex quota when available.

Use **Master / Workers** for one intelligent master and up to five workers selected from your eligible model pool. The master plans, delegates, contributes, reviews isolated worker branches, verifies integration and delivers one ready-for-review PR. Save and edit office-wide team presets, follow task results, or pause/resume the activity from Lite, the game menu or the terminal dashboard. Failed assignments get one retry with a different eligible model before master takeover. Use **Replay** on a current or retained activity to inspect its chronological events, filter by participant/task/type, and expand recorded evidence without running agents. Reported checks remain distinct from office-verified facts; missing history is explicit. See [Master / Workers](docs/master-workers.md).

Open **Activity heatmap** in Lite or the 2D/3D menu to see observed implementation, input waits, checks, retry-attempt work and review across workers and activities. Readable worker names (retained in history), summary cards, clickable phase highlights and a larger worker timeline help you explore recorded time. Hover for a preview or select a cell for phase/attempt details beside the timeline. Live intervals, worker-time versus wall-time totals, and expandable recording coverage explain unknown phases, restart gaps and retention. See [activity heatmap](docs/activity-heatmap.md) for phase boundaries and provider signal limitations.

Workers can record a **completion checklist** with actual check results, changed files and a PR link (or reasons they do not apply). Inspect it in worker terminals, lite cards, CLI worker details and finished queue tasks. Failed checks remain visible as needing attention; a ready terminal alone is not proof of success. See [completion checklists](docs/completion-checklist.md) for CLI/MCP submission and lifecycle.
See [the upstream integration notes](docs/upstream-integration.md) for the imported features and preserved fork behavior.

### Office tools and activities

Press **J** or choose **Smartphone** in the menu to find workers and helpers, open their terminals, send a prompt or review a helper report. Messages may queue while a worker is busy; replies and approvals are handled in the terminal. Phone history lasts for this browser session.

The garage uses Blender-built Lambo and Ferrari models with wheel arches, detailed wheels and roof-off cockpits. Drive them with the existing E/WASD controls. If the model asset fails to load, the original cars remain available. The build includes the models; Blender is only needed to regenerate them (see [Blender models](blender/README.md)).

Open **Boss Office** from the upstairs monitor (E), boss character, menu, or Lite header. Configure a standing mission, boss agent, and up to **10 workers** using a model pool or explicit slots. Turn it ON for continuous discovery, planning, implementation, independent checks, and PR delivery; OFF finishes the current initiative before stopping. Monitor and steer everything in one console. Your latest explicit direction takes priority; mission changes and steering reach discovery and active teams at safe checkpoints, and earlier queued ideas return to suggestions for reconsideration. The boss visits workers and sits on its office sofa when idle. Every hired worker, including discovery and team coordinators, keeps its visible desk avatar alongside the mobile Boss. The monitor is dedicated to Boss mode; Minesweeper has been removed. During host startup or reconnection, the console shows a connecting state until live Boss data arrives. See [Boss mode](docs/boss-mode.md).

TV playback controls and the room's lighting setting update every viewer on the floor immediately, including hosted floors. External video playback still depends on the source allowing playback/embedding.

At side angles, TV video is masked by the whiteboard’s thin panel and stand rather than its wider walking envelope.

Walk up to the **🗄️ Server Rack** beneath the west-wall machine monitor and press **E** (or open **Server rack** from the menu, command palette, or Lite's **🗄️ Rack** button) to inspect live CPU & memory sparklines, manage the machine's worker capacity limit, and control active worker dev servers (open in a new tab, toggle an inline preview iframe, jump to the owning worker's terminal, or stop a listening port with `SIGTERM`).

### Instant product cinema

The meeting room has a screening room: a screen on its far wall, a projector beside it, and the caption under the screen. When a worker finishes a feature it can record a short demonstration of what it built **against the actual build** — a real browser over the production bundle, one screenshot per step — caption each shot with the behaviour it shows, and put the reel on the screen with `office-workers cinema add`. Everyone on the floor watches the same shot at the same moment; the office keeps only the captions and the PNGs, so nothing video-shaped crosses the wire. At most twelve shots per reel, and a reel with an uncaptioned shot is refused. See [the screening room](docs/cinema.md).

Press **E** at the screen for the window: the floor's reels down the side, the shot you are watching with its caption, and **▶️ On the screen**, **⏸️**, **⏹️** and **◀ ▶** to step along. A new reel goes up as it arrives, `office-workers cinema list` says what is showing, and `office-workers cinema remove <id>` takes one off the floor.

Anyone on the floor can put a reel up or take one down: the screening room is shared, like the whiteboard and the TV. Local and remotely hosted floors use the same controls. Update both the office and the floor-host command for remote cinema: workers upload to their own host, which keeps the pictures and streams the room state. Screenshots are fetched through the paired connection; an offline host returns a clear error and its saved reels return after reconnect.

### Agent setup and remote terminals

OpenCode model selections use per-process configuration, including models set in the default worker or `--agent-args`; no `--model` flag is sent to its interactive CLI. OpenCode 2 workers start private servers so each receives its own settings. Leave Model on **Default** to retain your OpenCode settings. OpenCode 1 and OpenCode 2 load the office's status plugin differently — OpenCode 2 reads it as a package directory and drives its newer event stream, so both generations report working, tool use, waiting-for-approval, turn completion and errors — and the office writes whichever the worker's CLI needs. See [agents](docs/agents.md) for model, status and resume behavior.

Codex input alerts require a visible sign-in/trust prompt or a permission hook; missing startup hooks alone do not mean the worker needs you. Native Windows hook commands support cmd.exe and PowerShell with paths containing spaces; restart the office or floor host and existing Codex workers after updating. See [agent status tracking](docs/agents.md).

Antigravity CLI is selectable when hiring, configuring board agents and queue tasks, or choosing comparison candidates/reviewers. Install and sign in with `agy` on the office machine, then use `agent-office --agent agy` for the default. See [agent setup](docs/agents.md#antigravity-cli).

Antigravity office hooks observe invocation, completed tools and stop events without installing a pre-tool permission hook. Permissions follow the CLI settings. For automatic approval, set `"toolPermission": "always-proceed"` in `~/.gemini/antigravity-cli/settings.json` (the snake-case `tool_permission_mode` key is not supported). Update and restart the office, then resume the worker to replace older hooks that requested approval on every tool call.

Kilo Code is selectable in the same pickers. Install the Kilo CLI on the office machine (`npm install -g @kilocode/cli`) and sign in with `/connect` in a worker terminal, then use `agent-office --agent kilo` for the default — its other launcher name, `kilocode`, is the same CLI and is recognised too. Kilo's CLI is a fork of OpenCode's, so the office loads the same plugin it loads for an OpenCode worker, from the `kilo.json` of the worker's own checkout, and hands it the hook object Kilo's plugin loader calls: statuses, usage, checkpoints and the plan guard all work the same way, and your `~/.config/kilo` is never edited. See [agent setup](docs/agents.md#kilo-code).

Remote worker terminals provide **Local typing** for responsive editing over slow floor-host connections. Draft locally, then press Enter to send or use Insert to paste without submitting. Update both office and floor host to remove per-key acknowledgements and room-state refresh traffic. See [remote terminal typing](docs/floor-hosts.md#typing-in-remote-terminals).

Admins can remove a remote floor with the trash button in **Elevator**, including when its machine is offline. It disappears for everyone immediately; the joiner's checkout stays on their machine. If an older office left a stale row after deletion, delete it again after updating.

**Bring your own project from another computer.** Open **☰ → Connect your floor**. The office host generates a pairing code; the joiner enters the office's public URL, that code, and their own project folder, then copies and runs the join command from their agent-office checkout. The command calls Node directly so PowerShell preserves all CLI flags. The floor appears in the elevator immediately: no host-side path entry, `hosts add-floor`, or office restart. The joiner needs an installed, built copy of this version (`npm install`, then `npm run build`) even if the office runs with `npm run dev`. With ngrok, forward **4600** and use its HTTPS URL. Everyone in the office can control the joiner's terminals, so connect only to a trusted office. See [floor-host setup](docs/floor-hosts.md#quick-connect-from-the-ui).

If reconnect says the repository already has a floor after your saved token was lost or replaced, stop the machine's floor host. The office admin opens **Connect your floor**, finds the original offline machine under **Paired machines**, and clicks **Reconnect this machine**. Enter the joiner's original checkout path and share the generated command with them. It includes `--recover` to replace the incorrect saved credential while preserving the original machine and floors. Future reconnects use `node bin/agent-office.js floor-host` without a code.

The joiner's `floor-host` command automatically retries network disconnects and server shutdowns for 10 minutes per outage, with a delay capped at 15 seconds. It reuses the saved token; no new pairing code or command is needed. Ctrl+C stops immediately, and pairing refusals stop with their error.

Remote floor reconnects retain the saved machine identity even when the original pairing command is reused. For a changed URL of the same office, use `--same-office`. Agent CLIs must be available on the joiner's PATH; restart the floor host after installing one. See [floor-host setup](docs/floor-hosts.md#quick-connect-from-the-ui).

### Playable 2D Game

Open **`/2d`** for the complete office in a desktop, top-down view. It uses the same artwork, rooms, furniture, characters, collisions and feature modules as 3D. **Tab** opens the same menu: boards, Queue, Plan Comparison, Boss Office, Smartphone, meetings, messages, services, whiteboard, settings and the other office actions.

Walk with **WASD / arrows**, click the floor to walk there, click a worker to open its existing terminal, and use **E** beside a fixture. Scroll to zoom; the Manager uses its existing kiosk. The physical **elevator** and its menu provide all floors, project management, the rooftop bar and the garage. Castle, Station and custom maps work too. Golf, cars, arcade and the other activities keep their existing controls and aiming cameras, returning to the flat office view when finished.

The **View** selector switches 3D, 2D Game and Lite in the same tab while retaining the floor and running workers. Close dialogs with **✕** or **Esc** to resume controls immediately. 2D Game uses WebGL like 3D; **Lite** remains the lightweight, phone-friendly option. See [controls](docs/controls.md#2d-game-desktop), [architecture](docs/code-layout.md#playable-2d-client), and [screenshots and verification](docs/game2d-verification.md).

Press **Y** or use the top-bar **2D / 3D** toggle to switch views instantly in the same scene, without a page reload or reconnect. Your position, selected floor, workers and session stay intact; returning to 3D restores your previous view and facing. The shortcut is inactive while typing or a dialog is open. Finish camera-controlled activities before switching; Lite still opens a separate page. In 2D, jumping moves your character while the camera and cutaway stay anchored to the supporting floor.

In **2D Game**, open **Tab → 2D graphics settings** to choose **Reduced (current)** or **Enhanced**. Reduced is the default and preserves the existing quality. Enhanced increases rendering resolution (2–3× pixel ratio) and enables real-time shadows. Changes apply immediately, persist in this browser, and affect only 2D exploration; activities retain their original rendering. Choose Reduced on slower hardware.

### Worker appearances

Models in the office, character previews and model lab render without the blue-grey cartoon outlines. See [rendering](docs/features.md#model-rendering).
First-person hands render over the office without clearing it, so switching from 2D to 3D keeps the world visible.

Admins can choose Original and/or 20 code-built fictional characters in **Settings → Workers**. Select a roster and apply it immediately across all floors. Fictional characters never duplicate; extra workers use Original, and assignments survive restart. Each includes its signature outfit. See [worker appearances](docs/worker-appearances.md).

Admins can configure permissions, autonomous / auto-approve modes, access control, and launch defaults for all coding agents (OpenCode, Claude Code, Codex, Antigravity, Cursor, and more) through **Settings → Workers → Configure coding agents…**. Settings are office-scoped (stored in `.agent-office/coding-agents.json`) and apply to all launching workers across every floor. See [choosing an agent](docs/agents.md#office-scoped-coding-agents-configuration--permissions).

## Office interiors

Keep the original warm office or switch to the futuristic graphite-and-blue design from
**Settings → Building → Theme**. Choose **Original office** for the wood floors,
colorful chairs and pendant lamps, or **Futuristic office** for dark furniture, tiled finishes,
linear blue lighting and acoustic panels. Switching is live, keeps workers and terminals in
place, and is saved for everyone in the building. Calendar and holiday themes use the original
interior with their seasonal decorations.

For an interactive preview without signing in, run `npm run dev` and open
`http://localhost:5173/lab/office.html`. Its buttons switch between both interiors; add
`?view=meeting` for the glass-room view or `?interior=original` to start in the original office.
Drag to orbit and scroll to zoom. See [Maps](docs/maps.md#office-interiors) for the implementation.

## Controls

| Key | Action |
| --- | --- |
| W A S D | Walk (hold Shift to run) |
| Space | Jump |
| Mouse drag / wheel | Orbit / zoom the camera |
| Hold Space / left click | At table tennis: charge power, then release to shoot; mouse / arrows aim independently of WASD footwork |
| E | Interact: hire a worker, open its terminal, read a board, sit down, ride the elevator, play table tennis |
| P | Give a task to a new worker, or to the one at this desk |
| C | See a worker's changes: diff, commit, open a PR |
| N | Go to the next worker that's waiting on you |
| X | Send a worker home |
| Z | Send a finished worker on a break, or back to its desk |
| L | Hang a sign over a desk ("Operations", "Code cleanup") |
| T / Enter | Chat |
| V | Join voice; then hold V to talk |
| M | Mute / unmute in voice |
| Ctrl + Space | Dictate into a terminal or a prompt box: hold it and talk (or hold the **🎤**) |
| Tab | The ☰ menu: every window |
| Esc | Close any window |
| Ctrl + [ | Send Esc to a terminal, to close a menu like Claude's `/skills` or interrupt Claude (or **⎋ Esc** in its header) |

Table tennis uses a closer, elevated court camera with a 52° baseline field of view that widens only when needed for high shots and keeps the table and high balls in view, independently of shot aim. Only bats and one name per player are shown during a match; player bodies return when the match ends. Leaving the match restores your normal office view. The table tennis bot predicts reachable contacts after the table bounce and moves forward for short shots, rather than waiting at the end line. Difficulty affects reaction, movement, accuracy and occasional misses. Bots choose a consistent response per incoming ball, vary shot depth and power, and commit to misses so exhibitions advance through points naturally.

Serves bounce first on your own half, then cross the net and bounce on the receiver’s half. Returns must land on the opposite half. The 40 mm ball follows gravity and spin; service changes every two points, then every point from 10–10.

At the balcony table, press **E → Watch bots play** and choose a difficulty for each side. Both bots serve, rally and score automatically; finished matches restart after three seconds. Others can choose **Watch current bot match** to spectate. **E / Esc** leaves the view. The starter’s browser runs the simulation and must keep the office tab open and visible; when the starter leaves or disconnects, the exhibition stops for everyone.

The full list is in [docs/controls.md](docs/controls.md).

## Development

PRs and deployment defaults target **`sagardhande2942/agent-office-sd`**. With push access, push a feature branch directly and create a PR with `gh pr create --repo sagardhande2942/agent-office-sd --base main`. Without push access, fork this repository, push your branch to your fork, and create the PR with `gh pr create --repo sagardhande2942/agent-office-sd --base main --head <your-github-user>:<branch>`. Release installers download this repository’s published release artifacts; if no release is available, use the source installation instructions above.

```bash
npm install
npm run dev          # Vite with hot reload on :5173, the server on :4600 (password: 123)
npm run typecheck
npm test
npm run build && npm run e2e:live-view-toggle   # browser check of the live 2D/3D Y toggle
```

For quicker iteration, use `npm run test:focus -- tests/<feature>.test.ts` and run the full suite when the change is ready. `npm run test:profile` reports slow tests and file overhead; `npm run test:profile:focus -- tests/<feature>.test.ts` profiles just the selected files. Build fresh checkouts before integration tests. Every new implementation worker receives focused-testing guidance in its startup prompt, alongside project knowledge. See [Testing efficiently](docs/testing.md).

Server edits restart the server, not the workers. After changing `ptyhost.ts`, bump `PTY_PROTOCOL` in `ptys.ts` so the next server replaces the PTY host.

[docs/code-layout.md](docs/code-layout.md) says where the code lives, and where a new feature's pieces go.

The rules for coding agents working on this repository are in [`AGENTS.md`](AGENTS.md), which Codex, OpenCode and most other agent CLIs read. `CLAUDE.md` only imports it for Claude Code, so new rules go in `AGENTS.md`.

Every change to the app that lands on `main` is published as a GitHub release by [`.github/workflows/release.yml`](.github/workflows/release.yml), and `install.sh` installs the newest one. Bump `package.json`'s version to start a new minor.

## More

- [Features](docs/features.md): everything in the office, room by room
- [Agents](docs/agents.md): Claude Code, Codex, OpenCode, Kilo Code and the rest, models and effort, and the office's prompts
- [Floor hosts](docs/floor-hosts.md): running a floor or repo-less demo on someone else's machine, live terminal and room updates, and reconnecting after a disconnect
- [Configuration](docs/configuration.md): every command-line option, and where the office keeps its data
- [Maps](docs/maps.md): the castle, the space station, and making a map of your own
- [Workers' servers on your own computer](docs/tunnel.md): `agent-office tunnel`, which opens every worker's web server on your computer by itself
- [AWS reference](docs/aws.md): Tailscale, service tunnels, upgrades, and everything `deploy/aws.sh` does
- [Railway reference](docs/railway.md): what `deploy/railway.sh` sets up, and what the volume keeps
- [Fly.io reference](docs/fly.md): what `deploy/fly.sh` sets up, machine sizes, pausing and what the volume keeps
- [Dokploy reference](docs/dokploy.md): what `deploy/dokploy.sh` sets up on your Dokploy, and what the volume keeps
- [Coolify reference](docs/coolify.md): what `deploy/coolify.sh` sets up on your Coolify, building pushed commits, and what the volume keeps
- [Your own server](docs/self-hosting.md): the one-line setup for any Ubuntu or Debian server, or by hand behind Caddy or nginx
- [Azure reference](docs/azure.md): picking a VM size, pausing, and everything `deploy/azure.sh` does
- [How it works](docs/how-it-works.md): the architecture, and security notes
- [Code layout](docs/code-layout.md): where the code lives, adding a feature or an agent provider, and the size guard

- [Decisions](docs/decisions/further-enhancements.md): what the table of bots decided to build next, and why
- [Streaming to the TV](docs/tv-streaming.md): what plays on the lounge TV, and how every browser stays in step with it
- [The screening room](docs/cinema.md): recording a short captioned demonstration against the build, and showing it on the meeting room's wall

## License

[MIT](LICENSE)

Customize office scenery from **Menu → Customize objects**. Drag a plant, rug or coffee table to move it; choose Rotate or Scale for drag adjustments, or enter precise values. In 3D, WASD/arrows keep walking active and right-drag changes your view while left-drag edits objects. Everyone on the floor sees edits live; transforms save automatically on the office server and return for all players after reload or restart. See [Object placement](docs/object-placement.md).

Remote Git floors also support **Master / Workers**. Update and rebuild both the office and floor host, reconnect, then open the activity from the remote floor’s menu. Agents run with the host’s installed, signed-in CLIs. See [Master / Workers](docs/master-workers.md#remote-floors).

### Performance and frame rate

Open **Settings → You → Performance** to select **30, 60, 90, 120 FPS**, or **Match display** for 3D and 2D Game. The default is 60 FPS. This is a maximum: your display and device may run slower. Choose 30 FPS to reduce rendering power use; Match display can use more power on high-refresh screens. Changes apply immediately and persist in this browser.

Scene updates pause while the tab is hidden and run at up to 15 FPS while an ordinary window blocks movement. Scene editors retain the selected frame rate. Workers and network updates continue; returning to the tab resumes without advancing movement through the hidden interval. Lite (`/lite`) remains the lowest-cost view.

### Scrolling worker terminals in the CLI

While attached in `agent-office tui`, use the **mouse wheel** or **Page Up / Page Down** to review up to 5,000 lines of worker history. These gestures stay local rather than being typed into the worker. Page Down or scrolling down returns to live output; typing also returns to live output and sends your input normally. Ctrl+] returns to the dashboard. History is kept only for the attached worker and released on detach; full-screen workers are mirrored into a buffer that retains scrollback.

Curator evidence selection prioritizes referenced files, relevant implementation and tests, and matching passages within longer committed files. Missing context alone should leave a note unchanged rather than mark it as incorrect.

Model selectors offer **Use office default** to copy the provider, model and effort saved in office Settings, and **Use agent default** to remove the model override for the selected provider. Plan comparison and Master / Workers accept agent defaults too. Duplicate candidate provider/model choices remain rejected; different providers’ defaults may resolve to the same underlying model. On remote floors, agent defaults come from the host’s configuration.

The **☰ Office menu** has a bounded, scrollable action list. Search finds actions and display settings across all categories; **Open** is the default work view; **Spaces**, **Together**, **Account & team**, **Customize**, **Office**, and **Display** narrow browsing. **All** shows everything. **Pinned** shows your saved favorites, and the pin beside each action adds it to the top bar. Clear search to return to your selected category. Arrow keys navigate results; **Tab**, **Esc**, or the top-right **✕** closes the menu and restores mouse-look.

**View** contains 3D, 2D Game, Lite and 2D controls/graphics. Agent configuration and Knowledge curator live in **Settings → Workers**; account actions are under **Account & team**, and decorations under **Customize**. **Spaces** holds Whiteboard, Handoff station, Compare plans and Parallel worlds. Reach the rooftop through the elevator. Saved pins for consolidated entries redirect to View, Settings or Elevator; active status alerts stay on the top bar.

Knowledge is shared immediately across office workers. Use the Knowledge shelf's **Publish review** to persist shared notes in a separate PR. The floor checks pending reviews at startup and every minute, automatically applying merged proposals. **Sync approved** checks immediately. Curator proposals stay separate until approved; stale note edits are rejected. See [Knowledge Tree](docs/knowledge.md) for review policies and recovery. The committed tree also includes concise guides to [PR delivery](.agent-office/knowledge/conventions/pr-delivery.md), [completion evidence](.agent-office/knowledge/conventions/completion-evidence.md), [data recovery](.agent-office/knowledge/project/data-and-recovery.md), and [finding project documentation](.agent-office/knowledge/project/documentation-map.md). A [task reasoning checklist](.agent-office/knowledge/conventions/task-reasoning-checklist.md) links concrete guides for concurrency, remote ownership, authorization, modal focus and module boundaries.

The [Knowledge practical playbook](docs/knowledge.md#practical-playbook) provides implementation recipes, test selection, worker/host troubleshooting, state lifecycle guidance, coordination, and review examples for unfamiliar tasks and compact models.

The shelf keeps review history in an expandable **Reviews** summary so long delivery errors leave room for browsing. Its tree and note panes scroll independently on desktop and mobile.

If a curator plan contains conflicting actions on the same note, it gets one correction attempt before any edits are applied.

Curator failures display explicit CLI error diagnostics without including echoed knowledge prompts.

Human-verified active notes are preserved when curator evidence is incomplete. A downgrade proposal must cite contradictory repository evidence and explain the contradiction before review.

Knowledge publication accepts HTTPS and SSH GitHub/GitLab origins with a `.git` suffix. Knowledge review worktree creation runs asynchronously without checkout progress output. Failed publication reports Git diagnostics and exit codes or signals, retains its proposal branch for recovery, and leaves shared notes available for a fresh retry; see [Knowledge Tree](docs/knowledge.md).

Curator failures show bounded, credential-redacted CLI diagnostics and the model used by the run. If a provider request fails intermittently, retry Run now; a failed proposal remains available for inspection.
Reported provider spend persists across restarts and worker removal: Codex root-session tokens and OpenCode cumulative tokens have daily/all-time totals. The daily budget includes Claude estimates and known reported OpenCode/DeepSeek costs; unavailable costs are explicitly excluded. DeepSeek context occupancy is not accumulated as token spend. See [configuration](docs/configuration.md) for accounting scope.

Workers can have **Developer**, **Reviewer**, **Tester**, or **Researcher** roles. Choose a role in the hiring or task prompt dialog, or start a CLI/MCP prompt with `[Office worker role: reviewer]` followed by the task on the next line. Each role supplies specific responsibilities on subsequent office prompts and survives restarts. See [Worker roles](docs/agents.md#worker-roles) for reassignment and behavior.

### Agent handoff station

Transfer unfinished work through a durable, worker-reported packet with goal, progress, next steps, files, checks, unresolved questions and branch/worktree context. Open the Handoff station from the office menu (`☰`), command palette (`Ctrl+K`), or Lite; coding workers create and explicitly accept offers through `office-workers handoff` or the `handoff_*` MCP tools. Inbox delivery and human viewing do not count as acceptance, and acceptance does not change active tasks or move files. See [Agent handoff](docs/agent-handoff.md) for creation, acceptance, continuation and evidence semantics.

### Efficient master/worker coordination

Master / Workers and Boss mode give workers bounded implementation specifications with settled interfaces, concrete checks and explicit write scope. The master receives compact state and exception notices; routine progress monitoring runs in code. Workers report milestones, and overdue reports remain visible as progress unknown. Review findings can return to the same worker for one correction round before retry or takeover. Master diff review, integration ancestry and final checks still gate completion.

See [Master / Workers](docs/master-workers.md) for specifications, progress tools, recovery limits and usage accounting, and [Boss mode](docs/boss-mode.md) for independent verification. Agent-response bytes are not measured tokens; update both office and remote hosts for the new CLI/MCP contract.

Meeting workers already in the live roster are seated immediately when their avatars are redisplayed. Only newly added workers enter from the elevator.

Custom teams use caller-defined [meeting workflows](docs/custom-meetings.md) with named roles, bounded stages, structured result rules and checked file attachments. Definitions are saved with each session. Optional conditional stages skip unnecessary work; invalid final results receive at most two chair-only correction turns. Routed teams receive bounded, digest-checked predecessor reports inside their own checkout. Archives preserve the exact reviewed output bytes and keep attachment expansion in a separate derived file.

Memory-enabled meetings share [versioned Knowledge context and session reviews](docs/meeting-memory.md). Active participants read the floor tree; chairs write scoped unverified observations and review the exact final outputs before required completion.

An opt-in [task dispatcher](docs/task-routing.md) connects local meeting teams to a caller-owned queue, with durable claims, restart recovery and acknowledged room cleanup. Tasks can use a single ordinary desk worker or a meeting space. Workflow definitions, task content and lifecycle decisions come from the integration. Routing is disabled without explicit private configuration.

Caller-defined result contracts can bound reference lists with `minItems`/`maxItems`; `maxItems: 0` requires an empty list. See [custom meetings](docs/custom-meetings.md).

Task integrations may supply an optional generic `agent` choice (`provider`, `model`, `effort`) on each task. Explicit choices are frozen with the claim; omitted choices retain the Office default. See [task routing](docs/task-routing.md).

Custom workflow memory recovery preserves the frozen packet and recreates its notes archive; see [meeting memory](docs/meeting-memory.md).
