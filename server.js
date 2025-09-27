const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const app = express();
app.use(express.json());
app.use(cors());

mongoose.set("strictQuery", true);

const DB_NAME = "chessDB_core";
mongoose
  .connect(`mongodb://127.0.0.1:27017/${DB_NAME}`, {
    useNewUrlParser: true,
    useUnifiedTopology: true
  })
  .then(async () => {
    console.log(`Connected to Mongo (${DB_NAME})`);
    await seedIfEmpty();
  })
  .catch((err) => console.log("Mongo connection failed:", err.message));

const ChessProfileSchema = new mongoose.Schema({
  name: String,
  country: String,
  birth_year: Number,
  titles: [String],
  fide_rating: Number,
  notable_achievements: [String],
  notable_fact: String
});

const ChessProfile = mongoose.model("ChessProfile", ChessProfileSchema);

const initialRoster = [
  {
    "name": "Viswanathan Anand",
    "country": "India",
    "birth_year": 1969,
    "titles": ["GM", "World Champion (2007-2013)"],
    "fide_rating": 2754,
    "notable_achievements": [
      "First Indian Grandmaster (1988)",
      "5-time World Chess Champion",
      "First player to win World Championship in three formats: knockout, tournament, and match"
    ],
    "notable_fact": "Nicknamed 'The Tiger of Madras'."
  },
  {
    "name": "Magnus Carlsen",
    "country": "Norway",
    "birth_year": 1990,
    "titles": ["GM", "World Champion (2013-2023)"],
    "fide_rating": 2830,
    "notable_achievements": [
      "Highest peak rating in history (2882)",
      "5-time World Chess Champion",
      "World Rapid and Blitz Champion multiple times"
    ],
    "notable_fact": "Became World No.1 at age 19."
  },
  {
    "name": "Garry Kasparov",
    "country": "Russia",
    "birth_year": 1963,
    "titles": ["GM", "World Champion (1985-2000)"],
    "fide_rating": 2812,
    "notable_achievements": [
      "Held No.1 ranking for 20+ years",
      "Youngest ever undisputed World Champion at 22",
      "Defeated IBM's Deep Blue (1996)"
    ],
    "notable_fact": "Regarded as one of the greatest players of all time."
  },
  {
    "name": "Bobby Fischer",
    "country": "USA",
    "birth_year": 1943,
    "titles": ["GM", "World Champion (1972-1975)"],
    "fide_rating": 2785,
    "notable_achievements": [
      "First American World Chess Champion",
      "Won 20 consecutive games against world-class opponents",
      "1972 'Match of the Century' against Boris Spassky"
    ],
    "notable_fact": "Known for revolutionizing chess preparation."
  },
  {
    "name": "Anatoly Karpov",
    "country": "Russia",
    "birth_year": 1951,
    "titles": ["GM", "World Champion (1975-1985)"],
    "fide_rating": 2780,
    "notable_achievements": [
      "World Champion for a decade",
      "Over 160 tournament victories",
      "One of the greatest positional players"
    ],
    "notable_fact": "Rivalry with Kasparov is legendary."
  },
  {
    "name": "Pentala Harikrishna",
    "country": "India",
    "birth_year": 1986,
    "titles": ["GM"],
    "fide_rating": 2720,
    "notable_achievements": [
      "Became Grandmaster at 15",
      "Former World Junior Champion (2004)",
      "Multiple Olympiad medals"
    ],
    "notable_fact": "Second highest rated Indian player after Anand for many years."
  },
  {
    "name": "Vidit Gujrathi",
    "country": "India",
    "birth_year": 1994,
    "titles": ["GM"],
    "fide_rating": 2714,
    "notable_achievements": [
      "Became GM in 2013",
      "Captain of Indian Online Olympiad gold-winning team (2020)",
      "Strong presence in top-level tournaments"
    ],
    "notable_fact": "Known for his solid and positional style."
  },
  {
    "name": "Rameshbabu Praggnanandhaa",
    "country": "India",
    "birth_year": 2005,
    "titles": ["GM"],
    "fide_rating": 2727,
    "notable_achievements": [
      "Became GM at age 12 (second youngest ever)",
      "Defeated Magnus Carlsen multiple times",
      "World Cup 2023 finalist"
    ],
    "notable_fact": "Considered one of the brightest young stars in chess."
  },
  {
    "name": "Arjun Erigaisi",
    "country": "India",
    "birth_year": 2003,
    "titles": ["GM"],
    "fide_rating": 2721,
    "notable_achievements": [
      "Became GM at age 14",
      "Winner of Tata Steel Challengers 2022",
      "Strong rapid and blitz player"
    ],
    "notable_fact": "Part of India's new generation of elite players."
  },
  {
    "name": "Koneru Humpy",
    "country": "India",
    "birth_year": 1987,
    "titles": ["GM", "Women's World Rapid Champion (2019)"],
    "fide_rating": 2586,
    "notable_achievements": [
      "Became GM in 2002 (youngest woman at the time)",
      "Winner of 2019 Women's World Rapid Championship",
      "Multiple medals in team events for India"
    ],
    "notable_fact": "One of the strongest women players in history."
  }
];

async function seedIfEmpty() {
  const existing = await ChessProfile.estimatedDocumentCount();
  if (existing === 0) {
    await ChessProfile.insertMany(initialRoster);
    console.log("Seeded chess profiles");
  }
}

const BASE = "/grandmasters";

app.get(BASE, async (req, res) => {
  try {
    const list = await ChessProfile.find();
    res.json(list);
  } catch (e) {
    res.status(500).json({ error: "Fetch failed" });
  }
});

app.post(BASE, async (req, res) => {
  try {
    const created = await ChessProfile.create(req.body);
    res.status(201).json(created);
  } catch (e) {
    res.status(400).json({ error: "Create failed" });
  }
});

app.patch(`${BASE}/:id`, async (req, res) => {
  try {
    const updated = await ChessProfile.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );
    if (!updated) return res.status(404).json({ error: "Profile not found" });
    res.json(updated);
  } catch (e) {
    res.status(400).json({ error: "Update failed" });
  }
});

app.delete(`${BASE}/:id`, async (req, res) => {
  try {
    const removed = await ChessProfile.findByIdAndDelete(req.params.id);
    if (!removed) return res.status(404).json({ error: "Profile not found" });
    res.json({ message: "Profile removed" });
  } catch (e) {
    res.status(400).json({ error: "Delete failed" });
  }
});


app.get(`${BASE}/queries/rating/:min`, async (req, res) => {
  const min = Number(req.params.min) || 0;
  try {
    const rows = await ChessProfile.find({ fide_rating: { $gte: min } });
    res.json(rows);
  } catch {
    res.status(500).json({ error: "Query failed" });
  }
});

app.get(`${BASE}/queries/title/:abbr`, async (req, res) => {
  const abbr = String(req.params.abbr || "").toUpperCase();
  try {
    const rows = await ChessProfile.find({ titles: abbr });
    res.json(rows);
  } catch {
    res.status(500).json({ error: "Query failed" });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Chess service listening on ${PORT}`);
});
