import { connectDB } from './config/db.js';
import { AthleteProfile } from './models/AthleteProfile.js';
import { HistoryRecord } from './models/HistoryRecord.js';
import { AnalysisState } from './models/AnalysisState.js';

const seedData = async () => {
  await connectDB();

  console.log('[Seed] Clearing existing data...');
  await AthleteProfile.deleteMany({});
  await HistoryRecord.deleteMany({});
  await AnalysisState.deleteMany({});

  console.log('[Seed] Inserting sample athlete profile...');
  const profile = await AthleteProfile.create({
    name: 'Arjun Kumar',
    age: 19,
    gender: 'Male',
    height: 178,
    weight: 72,
    state: 'Tamil Nadu',
    district: 'Chennai',
  });

  console.log('[Seed] Inserting evaluation history...');
  await HistoryRecord.create([
    {
      sportName: 'Cricket',
      date: new Date().toLocaleDateString(),
      score: 88.5,
      category: 'ELITE',
      athleteId: profile._id,
    },
    {
      sportName: 'Football',
      date: new Date().toLocaleDateString(),
      score: 79.2,
      category: 'ADVANCED',
      athleteId: profile._id,
    },
  ]);

  console.log('[Seed] Inserting sample analysis state...');
  await AnalysisState.create({
    athleteId: profile._id,
    physical: {
      tasks: {
        pushups: {
          id: 'pushups',
          name: 'Push-up Endurance',
          type: 'count',
          benchmark: 30,
          result: 32,
          score: 92,
          speedScore: 85,
          staminaScore: 90,
          strengthScore: 95,
        },
      },
      totalScore: 92,
    },
    mental: {
      reactionTimeScore: 85,
      quizScore: 90,
      totalScore: 88,
    },
    certificate: {
      score: 95,
      certificates: [],
      verified: true,
    },
  });

  console.log('[Seed] Database successfully populated with sample data!');
  process.exit(0);
};

seedData().catch((err) => {
  console.error('[Seed Error]', err);
  process.exit(1);
});
