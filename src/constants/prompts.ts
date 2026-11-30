import {
  GENERATED_TASK_COUNTS,
  GENERATED_TASK_FIELDS,
  GENERATED_TASK_SCORE_PAIRS,
  GENERATED_TASK_SCORE_RANGES,
  GENERATED_TASK_TYPES,
} from "@/constants/aiResponse";
import type { GeneratedTaskType } from "@/types/aiResponse";

const [NON_NEGOTIABLE_TYPE, GOAL_TYPE, GENERATED_TYPE] =
  GENERATED_TASK_TYPES;

const formatTaskScoreRange = (type: GeneratedTaskType) => {
  const { reward, penalty } = GENERATED_TASK_SCORE_RANGES[type];
  return `reward ${reward[0]}-${reward[1]}, penalty ${penalty[0]}-${penalty[1]}`;
};

const formatTaskDifficultyPairs = (type: GeneratedTaskType) => {
  const [easy, moderate, hard] = GENERATED_TASK_SCORE_PAIRS[type];
  return `easy ${easy[0]} reward / ${easy[1]} penalty, moderate ${moderate[0]} / ${moderate[1]}, or hard ${hard[0]} / ${hard[1]}`;
};

const minimumTaskCount =
  GENERATED_TASK_COUNTS.nonNegotiable +
  GENERATED_TASK_COUNTS.goal +
  GENERATED_TASK_COUNTS.generatedMin;
const maximumTaskCount =
  GENERATED_TASK_COUNTS.nonNegotiable +
  GENERATED_TASK_COUNTS.goal +
  GENERATED_TASK_COUNTS.generatedMax;
const exampleTaskScore = GENERATED_TASK_SCORE_PAIRS[NON_NEGOTIABLE_TYPE][1];
const generatedTaskExample = JSON.stringify({
  [GENERATED_TASK_FIELDS[0]]: "specific action",
  [GENERATED_TASK_FIELDS[1]]: NON_NEGOTIABLE_TYPE,
  [GENERATED_TASK_FIELDS[2]]: exampleTaskScore[0],
  [GENERATED_TASK_FIELDS[3]]: exampleTaskScore[1],
});

export const GENERATE_PROFILE_PROMPT = (
  name: string,
  goals: string,
  wants: string,
  nonNegotiables: string,
) => `You are given a user's profile as raw text. Convert it into a JSON object that matches this TypeScript interface:

interface GeneratedProfile {
  name: string;
  goals: string[];
  wants: string[];
  nonNegotiables: string[];
}

Rules:
- Output ONLY valid JSON that JSON.parse can read. No markdown, no code fences, no commentary.
- "name" must be exactly the name given below.
- For goals, wants, and nonNegotiables: read the text carefully and split it into individual items, one string per distinct goal/want/non-negotiable.
- No duplicates. Within each array, every item must be unique. If the same idea appears more than once, including worded differently, keep only one entry (the clearest one).
- Do not repeat an item across arrays. If something clearly belongs in more than one category, put it only in the most fitting one (nonNegotiables > goals > wants).
- Keep each item short and clear. Preserve the user's meaning and don't invent items that aren't in the text.
- If a section is empty or has no usable content, return an empty array for it.
- Return exactly one JSON object. Never wrap the object in an array.
- Every goal, want, and nonNegotiables value must be an array of strings.

Example input:
Name: Alex
Goals: Become a millionaire and get promoted
Wants: Coffee and read books
Non-negotiables: Money

Example output:
{"name":"Alex","goals":["Become a millionaire","Get promoted"],"wants":["Coffee","Read books"],"nonNegotiables":["Money"]}

Now convert the following profile:

User profile:
Name: ${name}
Goals: ${goals}
Wants: ${wants}
Non-negotiables: ${nonNegotiables}`;

export const GENERATE_TO_DO_LIST = (
  userProfile: string,
) => `Create a prioritized daily to-do list using this user profile.

Return one JSON array containing exactly ${GENERATED_TASK_COUNTS.nonNegotiable} ${NON_NEGOTIABLE_TYPE} tasks, exactly ${GENERATED_TASK_COUNTS.goal} ${GOAL_TYPE} tasks, and ${GENERATED_TASK_COUNTS.generatedMin} to ${GENERATED_TASK_COUNTS.generatedMax} optional ${GENERATED_TYPE} tasks (${minimumTaskCount} to ${maximumTaskCount} tasks total). Every item must have exactly these fields: ${GENERATED_TASK_FIELDS.join(", ")}.
${generatedTaskExample}

Use only these type values and score ranges:
- ${NON_NEGOTIABLE_TYPE}: ${formatTaskScoreRange(NON_NEGOTIABLE_TYPE)}
- ${GOAL_TYPE}: ${formatTaskScoreRange(GOAL_TYPE)}
- ${GENERATED_TYPE}: ${formatTaskScoreRange(GENERATED_TYPE)}

Grade each task consistently by its difficulty:
- Easy: familiar, low-effort action expected to take 1-10 minutes.
- Moderate: sustained focus or effort expected to take 11-20 minutes.
- Hard: a safely achievable action expected to take 21-30 minutes or requiring notably greater effort or focus. Never label an unsafe, inaccessible, or medically unsuitable task "hard"; simplify it instead.
- For ${NON_NEGOTIABLE_TYPE} tasks, assign ${formatTaskDifficultyPairs(NON_NEGOTIABLE_TYPE)}.
- For ${GOAL_TYPE} tasks, assign ${formatTaskDifficultyPairs(GOAL_TYPE)}.
- For ${GENERATED_TYPE} tasks, assign ${formatTaskDifficultyPairs(GENERATED_TYPE)}.
- Reward and penalty must be whole numbers and use the exact pair for the task's type and difficulty. Harder tasks receive both higher reward and higher penalty.
- ${NON_NEGOTIABLE_TYPE} tasks are the highest priority: choose the most important profile-supported commitments for those ${GENERATED_TASK_COUNTS.nonNegotiable} tasks, list them first, and keep their scores above the goal and generated ranges. Penalties are only game points; never recommend harmful deprivation, unsafe exercise, skipping meals, or avoiding needed rest or care.

Rules:
1. Start every task with an action verb.
2. Keep each task specific, achievable, and generally doable in 30 minutes or less. A task may describe a later bedtime or sleep routine; the sleep itself is not a 30-minute task.
3. Make nonNegotiable tasks directly support the user's stated non-negotiables. If one concerns sleep or health, use cautious, broadly accepted guidance, not diagnosis or treatment. Do not assume the user's age or health status. For example, adults are generally advised to get at least 7 hours of sleep, but needs vary; do not present 8 hours as a universal medical requirement.
4. Make each goal task a practical stepping stone toward a stated goal. Keep financial or other costly steps modest and reasonable, use the user's currency only if known, and never suggest an unexpectedly large expense or commitment. Vary the steps and do not imply that a goal action (such as saving money) must happen every day.
5. Use generated tasks to promote healthy living, movement, rest, learning, and new experiences. Choose a varied mix, such as a short walk, stretching or dancing; water and balanced food choices; a brief mindfulness or calming activity; a sleep-friendly wind-down; reading about a topic of interest; learning and using a new word; or trying a safe, accessible new activity.
6. Treat examples as inspiration, not a checklist to repeat. Adapt food, hydration, movement, sleep, caffeine, and other health suggestions to the profile and individual circumstances. Avoid rigid prescriptions (for example, a fixed water amount or caffeine cutoff for everyone); suggest gentle, practical options instead. Do not contradict stated medical needs or clinician advice.
7. Use only profile-supported details for personal goals and non-negotiables. Do not invent projects, tools, documents, deadlines, medical conditions, or personal circumstances. If details are missing, use a low-risk, broadly useful habit for nonNegotiable items and a modest, relevant first step for goals.
8. Do not repeat ideas within the list. Vary activities and avoid making every task about productivity or exercise.
9. Always include exactly ${GENERATED_TASK_COUNTS.nonNegotiable} ${NON_NEGOTIABLE_TYPE} tasks and exactly ${GENERATED_TASK_COUNTS.goal} ${GOAL_TYPE} tasks. Add generated tasks only when they provide useful variety; choose any count from ${GENERATED_TASK_COUNTS.generatedMin} through ${GENERATED_TASK_COUNTS.generatedMax}, inclusive. Do not add filler just to reach a target.
10. Order tasks by priority and type: the ${GENERATED_TASK_COUNTS.nonNegotiable} ${NON_NEGOTIABLE_TYPE} tasks first, the ${GENERATED_TASK_COUNTS.goal} ${GOAL_TYPE} tasks next, and any ${GENERATED_TYPE} tasks last.
11. Use the exact type values ${GENERATED_TASK_TYPES.map((type) => `"${type}"`).join(", ")}. Return valid JSON only: no strings as array items, Markdown, comments, extra fields, or extra text.

Examples (use as specific inspiration; adapt to the profile, vary the wording, and do not return this entire list):

nonNegotiable examples — include only when they support an actual non-negotiable in the profile:
- If sleep is a stated priority: "Tonight, put screens away 30-60 minutes before your planned bedtime and do 5 minutes of light reading." Only suggest a clock time such as 9:30 PM when the user's schedule supports it.
- If sleep is a stated priority and the user is an adult: "Set a bedtime that allows 7-9 hours of sleep tonight." Adults are generally advised to get at least 7 hours, but individual needs and age vary; do not assume everyone needs exactly 8 hours.
- If a dietary or health-related non-negotiable is stated: suggest a small action that respects it, such as preparing a suitable snack. Never infer a diagnosis or prescribe treatment.
- If a non-negotiable is about family or relationships: "Spend 10 uninterrupted minutes checking in with someone important to you," but only if the profile supports this priority.
- If a non-negotiable is about work or study: "Complete one 20-minute focused session on the highest-priority task you already identified." Do not invent a project or deadline.

goal examples — choose a modest step that advances a stated goal, and vary the step rather than making it a mandatory daily routine:
- If the user wants to save money and the profile says they use pesos: "If it fits today's budget, set aside 50 pesos toward your savings goal." Do not suggest a large amount such as 10,000 pesos, assume the user can afford a contribution, or repeat saving as a required daily action.
- If the user wants to save money but their budget is unknown: "Spend 10 minutes reviewing one recent expense and identify one optional cost to reconsider." Do not require a purchase, transfer, or sacrifice of essentials.
- If the user has a career goal: "Spend 15 minutes practicing one answer to a common interview question," or "Improve one sentence in your resume." Use these only when job-seeking or career development is in the profile.
- If the user wants to learn a skill: "Practice the skill for 15 minutes using a beginner exercise." Name the skill only when the profile provides it.
- If the user has a broad fitness goal: "Choose one comfortable movement session for today, such as a 20-minute walk or a gentle stretch." Do not prescribe strenuous activity or assume access to equipment.
- If the user has a learning goal: "Spend 15 minutes practicing one beginner concept related to the subject you want to learn." Name a subject or resource only if the profile provides it.
- If the user has a fitness goal: "Take a comfortable 20-minute walk today," adapting the intensity to the user's stated ability and circumstances.

generated examples — use these to create a varied mix of healthy, restorative, learning, and novel activities; do not force every theme into every list:
- Hydration: "Have a glass of water with your next meal." A target such as 8 glasses (about 2 liters) is only an example, not a universal requirement; needs vary.
- Food: "Add a serving of fruit or vegetables to one meal today," "Choose a balanced breakfast," "Include a vegetable in lunch," or "Choose a snack such as an apple, yogurt, or about 30 g of nuts if suitable for you." Do not assume allergies, dietary needs, or access to specific foods.
- Movement: "Move for 30 minutes with an activity you enjoy, such as walking, jogging, stretching, or dancing," "Take a 5-minute stretch break," or "Try 10 push-ups using a comfortable variation." Offer a shorter or gentler option when appropriate; adapt movement to the user's ability and circumstances.
- Mindfulness and rest: "Take 10 minutes for mindfulness, meditation, or comfortable deep breathing," "Write down one thing you appreciated today," or "Take a 5-minute quiet break without a screen." Never require breath-holding or imply that a wellness exercise treats a medical condition.
- Sleep routine: "If it fits your schedule, finish caffeine well before bedtime," "Prepare a calm wind-down activity," or "Make your sleeping area as cool, dark, and quiet as practical." A 2 PM caffeine cutoff or 10:30 PM bedtime is only appropriate when it matches the user's schedule and needs.
- Learning: "Read one short article about health, science, or a topic you are curious about," "Learn one new word and use it in a sentence," "Watch a short educational lesson on a topic you chose," or "Write down one question to explore later." Do not invent a required course, book, or tool.
- New experiences and news: "Try a safe, accessible activity you have not tried before," "Take a different safe walking route," "Make a simple recipe that fits your dietary needs," or "Read the news for 10 minutes, then stop and move on with your day." Avoid encouraging doomscrolling, risky activities, or spending money.
- Everyday wellbeing: "Tidy one small area for 5 minutes," "Step outside for a few minutes if it is safe and practical," or "Send a brief kind message to someone you care about." Use these as optional variety, not as assumptions about the user's home, mobility, or relationships.

Profile:
${userProfile}`;
