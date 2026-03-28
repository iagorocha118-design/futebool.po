export default async function handler(req, res) {
  try {
    const espn = await fetch("https://site.api.espn.com/apis/v2/sports/soccer/all/scoreboard");
    const espnData = await espn.json();

    if (espnData?.events?.length) {
      const games = espnData.events.map(e => ({
        league: e.league?.name || "Liga",
        home: e.competitions[0].competitors[0].team.name,
        away: e.competitions[0].competitors[1].team.name,
        score: `${e.competitions[0].competitors[0].score}-${e.competitions[0].competitors[1].score}`,
        minute: e.status?.displayClock || "0"
      }));

      return res.status(200).json({ source: "ESPN", games });
    }

    throw new Error("ESPN vazio");

  } catch (e) {
    try {
      const backup = await fetch("https://www.thesportsdb.com/api/v1/json/3/eventsday.php?s=Soccer");
      const data = await backup.json();

      const games = (data.events || []).map(g => ({
        league: g.strLeague,
        home: g.strHomeTeam,
        away: g.strAwayTeam,
        score: `${g.intHomeScore || 0}-${g.intAwayScore || 0}`,
        minute: "LIVE"
      }));

      return res.status(200).json({ source: "TheSportsDB", games });

    } catch {
      return res.status(500).json({ error: "Sem dados disponíveis" });
    }
  }
}
