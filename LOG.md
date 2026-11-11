# CacheLab build log

## Day 1
- Created the GitHub repo and cloned it.
- Set up a monorepo with three packages: core, server and worker.
- Set up TypeScript with one shared base config, and Prettier for formatting.
- Wrote the Docker file for Redis Stack and MongoDB.

**What broke:** Docker could not start MongoDB. First it failed with "read-only file system" because my C: drive was almost full (about 1 GB free). After I freed space, MongoDB crashed with "exec format error" even though the image was the right CPU type.

**How I fixed it:**
- Found the space users with WizTree and removed a 5.2 GB old crash dump file from a Windows Temp folder (checked it with -WhatIf first), and turned off hibernation to free 6 GB.
- Purged Docker's stored data, then downloaded both images fresh. Both containers then ran healthy.

**What I learned:**
- A workspace links several packages inside one repo.
- Docker needs free disk space to unpack images, and a nearly full drive makes its storage go read-only.
- Interrupted downloads can leave damaged data behind. Deleting the image did not fix it, but purging Docker's storage did.
- Always preview a delete with -WhatIf before running it.
- The Redis and Mongo URLs are addresses we choose ourselves when we run them locally.