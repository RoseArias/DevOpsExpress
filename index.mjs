import express from 'express';
import fetch from 'node-fetch';
const si = (await import('systeminformation')).default;
const app = express();
app.set("view engine", "ejs");
app.use(express.static("public"));

//for render
const port = process.env.PORT || 4000;


app.get('/', (req, res) => {
  res.locals.title = "HW1 Kubernetes";
  res.locals.currentPage = "index";

  res.render('index');
});

app.get('/containers', (req, res) => {
  res.locals.title = "HW1 Containers";
  res.locals.currentPage = "containers";

  res.render('containers');
});

app.get('/devops', async (req, res) => {
  res.locals.title = "HW1 DevOps";
  res.locals.currentPage = "devops";

  try {
    const [system, cpu, mem, time] = await Promise.all([
      si.osInfo(),
      si.cpu(),
      si.mem(),
      si.time()
    ]);

    const sysData = {
      os: `${system.distro} ${system.release}`,
      cpu: cpu.brand,
      ram: (mem.total / 1024 / 1024 / 1024).toFixed(2),
      uptime: Math.floor(time.uptime / 3600)
    }

    res.render('devops', { sysData });
  } catch (error) {
    console.error(error);
    res.render('devops', { sysData: null });
  }
});

app.get('/orchestration', (req, res) => {
  res.locals.title = "HW1 Container Orchestration";
  res.locals.currentPage = "orchestration";

  res.render('orchestration');
});

app.get('/insights', async (req, res) => {
  res.locals.title = "HW1 Insights";
  res.locals.currentPage = "insights";

  //https://docs.github.com/en/rest/using-the-rest-api/getting-started-with-the-rest-api?apiVersion=2026-03-10
  const repos = [
    "kubernetes/kubernetes",
    "jenkinsci/jenkins",
    "ansible/ansible"
  ];

  try {
    const repoData = await Promise.all(
      repos.map(async (repo) => {
        const response = await fetch(`https://api.github.com/repos/${repo}`, {
          headers: {
            "Accept": "application/vnd.github+json",
            "X-GitHub-Api-Version": "2026-03-10",
            "User-Agent": "devops-homework-project"
          }
        });

        if (!response.ok) {
          throw new Error(`GitHub API error for ${repo}: ${response.status}`);
        }

        const data = await response.json();

        return {
          name: data.full_name,
          description: data.description,
          stars: data.stargazers_count,
          forks: data.forks_count,
          issues: data.open_issues_count,
          updated: data.updated_at,
          url: data.html_url,
          avatar: data.owner.avatar_url
        };
      })
    );
    console.log(repoData);
    res.render("insights", { repoData });
  } catch (error) {
    console.error(error);
    res.render("insights", { repoData: [], error: "Could not load GitHub data. Most likely API rate limited" });
  }


});


app.listen(port, () => {
  console.log(`Example app listening on port ${port}`);
});

