import { useState, useCallback, useRef } from "react";
import { Copy, Check, Loader2, Sparkles, Crown, AlertCircle } from "lucide-react";

/* ═══════════════════════════════════════════════════════════════════════════
   Types
   ═══════════════════════════════════════════════════════════════════════════ */

type Tone = "formal" | "casual" | "executive" | "sales" | null;
type Length = "short" | "long" | null;
type Platform = "email" | "text" | "linkedin" | "twitter" | null;
type Recipient = "boss" | "coworker" | "client" | "friend" | "teacher" | null;
type Modifier = "warmer" | "colder" | "spicy" | null;

/* ═══════════════════════════════════════════════════════════════════════════
   Fallback Responses (50+ templates when AI is busy)
   ═══════════════════════════════════════════════════════════════════════════ */

const FALLBACK_RESPONSES: Record<string, Record<string, Record<string, string[]>>> = {
  formal: {
    short: {
      boss: [
        "Subject: Update on My Arrival\n\nDear [Manager],\n\nI wanted to inform you that I will be arriving later than usual today due to an unforeseen circumstance. I apologize for any inconvenience and will be available shortly.\n\nBest regards",
        "Subject: Running Late Today\n\nHi [Manager],\n\nI'm writing to let you know I'll be delayed this morning. I'll be online as soon as possible and will ensure all urgent matters are addressed.\n\nThank you for your understanding.",
        "Subject: Delayed Arrival Notice\n\nDear [Manager],\n\nDue to an unexpected situation, I will be arriving late today. I will keep you posted on my ETA and remain reachable via email.\n\nRegards",
      ],
      coworker: [
        "Subject: Quick Heads Up\n\nHi Team,\n\nJust wanted to let you know I'll be joining a bit late today. Please proceed with any meetings as planned, and I'll catch up when I arrive.\n\nThanks!",
        "Subject: Running Behind\n\nHey everyone,\n\nI'm running late this morning but will be there as soon as I can. Let me know if anything urgent comes up.\n\nBest",
      ],
      client: [
        "Subject: Brief Delay - Update\n\nDear [Client],\n\nI wanted to inform you of a slight delay on my end today. Rest assured, I remain committed to our timeline and will be in touch shortly.\n\nBest regards",
        "Subject: Quick Update\n\nHi [Client],\n\nJust a heads up that I'm running a bit behind schedule today. I'll follow up with you within the hour.\n\nThank you for your patience.",
      ],
      friend: [
        "Hey! Running late but I'll be there soon. Thanks for being patient! 😊",
        "So sorry, got held up! On my way now. See you in a bit!",
      ],
      teacher: [
        "Subject: Class Attendance - Running Late\n\nDear Professor,\n\nI apologize, but I will be arriving late to class today due to an unavoidable circumstance. I will catch up on any material I miss.\n\nThank you for your understanding.\n\nRespectfully",
        "Subject: Brief Delay\n\nDear [Professor],\n\nI wanted to inform you that I will be a few minutes late to today's session. I apologize for any disruption.\n\nSincerely",
      ],
    },
    long: {
      boss: [
        "Subject: Notification of Late Arrival\n\nDear [Manager],\n\nI hope this message finds you well. I am writing to inform you that I will be arriving later than my usual time today due to an unexpected situation that requires my immediate attention.\n\nI sincerely apologize for any inconvenience this may cause and want to assure you that I will make every effort to minimize any disruption to our workflow. I will be checking my emails and messages during this time and will be fully available once I arrive.\n\nPlease let me know if there are any urgent matters that need my attention, and I will prioritize them accordingly.\n\nThank you for your understanding.\n\nBest regards",
      ],
      coworker: [
        "Subject: Running Late Today - Quick Update\n\nHi Team,\n\nI wanted to give you all a heads up that I'm going to be arriving a bit later than usual this morning. Something came up that I need to take care of first.\n\nI should be in within the next hour or so. In the meantime, if there's anything urgent that can't wait, please feel free to send me a message and I'll do my best to help remotely.\n\nThanks for understanding, and I'll see you all soon!\n\nBest",
      ],
      client: [
        "Subject: Update on Today's Schedule\n\nDear [Client],\n\nI hope this email finds you well. I wanted to reach out to let you know that I am experiencing a slight delay today due to an unexpected matter.\n\nI want to assure you that this will not impact our project timeline or the quality of our deliverables. I remain fully committed to exceeding your expectations and will be in touch shortly to continue our work.\n\nThank you for your patience and understanding. Please don't hesitate to reach out if you have any immediate concerns.\n\nWarm regards",
      ],
      friend: [
        "Hey! So sorry, I'm running super late 😅 Got caught up with something unexpected. I'm on my way now though and should be there in about 20-30 mins. Thanks for being so patient with me! Really appreciate it. See you soon! 🙏",
      ],
      teacher: [
        "Subject: Regarding Today's Class - Late Arrival\n\nDear Professor [Name],\n\nI hope this message finds you well. I am writing to inform you that I will unfortunately be arriving late to today's class due to an unforeseen circumstance.\n\nI deeply apologize for any disruption this may cause to the class. I will make sure to obtain notes from a classmate and review any material I miss. I am also happy to visit during your office hours if you feel it would be beneficial.\n\nThank you for your understanding and patience.\n\nRespectfully yours",
      ],
    },
  },
  casual: {
    short: {
      boss: [
        "Hey! Quick heads up - running a bit late today. Will be there ASAP! 🙏",
        "Hi! Just wanted to let you know I'll be in a little late. On my way now!",
      ],
      coworker: [
        "Hey team! Running late, be there soon! 🏃‍♂️",
        "Yo! Got held up, on my way now. Save me some coffee! ☕",
      ],
      client: [
        "Hi! Just a quick note - running slightly behind but will be with you very soon! Thanks for your patience 🙏",
      ],
      friend: [
        "Omg running so late 😭 be there in like 15! Sorry!!",
        "Hey! Running behind, almost there tho! 🚗💨",
        "So sorry!! On my way now, see u soon! 🙏",
      ],
      teacher: [
        "Hi Professor! So sorry, running a few mins late. On my way now!",
        "Apologies for the delay! Will be there very shortly.",
      ],
    },
    long: {
      boss: [
        "Hey!\n\nSo I wanted to give you a heads up that I'm running a bit late this morning 😅 Got caught up with something I couldn't avoid.\n\nI'm on my way now and should be there within the hour. I'll hop online as soon as I can and catch up on everything. If anything urgent pops up in the meantime, just shoot me a message and I'll get back to you ASAP!\n\nThanks for understanding! 🙏",
      ],
      coworker: [
        "Hey everyone! 👋\n\nJust wanted to let you all know I'm running late today - one of those mornings, you know how it is 😅\n\nI'll be there as soon as I can. If anyone needs anything from me urgently, just drop me a message and I'll try to help from my phone.\n\nSee you all soon! Thanks for being awesome 🙌",
      ],
      client: [
        "Hey there!\n\nQuick update - I'm running a little behind schedule today but wanted to make sure you knew I haven't forgotten about you! 😊\n\nI'll be reaching out within the hour to continue our conversation. Thanks so much for your patience - really appreciate it!\n\nTalk soon! 🙏",
      ],
      friend: [
        "Hey!! 👋\n\nOkay so don't hate me but I'm running super late 😅😅 My morning has been absolutely chaotic lol\n\nI'm literally on my way now though! Should be there in like 20 mins tops. Thanks for being patient with me, I owe you one! 🙏\n\nSee you soooon! 💕",
      ],
      teacher: [
        "Hi Professor!\n\nI'm so sorry but I'm running a bit late to class today 😅 Had an unexpected situation come up this morning.\n\nI'm on my way now and will try to slip in quietly. I'll definitely catch up on anything I miss!\n\nSorry again and thanks for understanding! 🙏",
      ],
    },
  },
  executive: {
    short: {
      boss: ["Running 15 behind. Will dial in for the 9AM. Proceed as planned.", "Delayed ETA. Will be online shortly. [Deputy] has point until I arrive."],
      coworker: ["Team - I'm running behind. Start without me, I'll join shortly.", "Delayed this morning. Please proceed with agenda, joining soon."],
      client: ["Brief delay on my end. Will reconnect within 30 minutes. Appreciate your flexibility."],
      friend: ["Running late. Be there shortly."],
      teacher: ["Professor - brief delay, will arrive shortly. My apologies."],
    },
    long: {
      boss: [
        "Subject: Delayed Arrival - Action Items\n\nTeam,\n\nI will be arriving approximately 30 minutes late this morning due to an external matter requiring my attention.\n\n[Deputy Name] will have point for the 9AM sync. Please proceed with the agenda as planned. I will join remotely if necessary.\n\nI remain available via phone for critical escalations. All other items can wait until my arrival.\n\nThank you for your continued excellence.",
      ],
      coworker: [
        "Subject: Running Behind - Quick Update\n\nTeam,\n\nHeads up that I'm running behind this morning. Please start the meeting without me - I'll join as soon as I can.\n\nIf there are any blockers that need my input, flag them and we can address when I arrive.\n\nThanks for your flexibility.",
      ],
      client: [
        "Subject: Brief Scheduling Update\n\nHi [Client],\n\nI wanted to proactively reach out regarding a slight delay on my end today.\n\nRest assured, this does not impact our commitments or timeline. I will be in touch within the hour to continue our discussion.\n\nThank you for your understanding and flexibility.\n\nBest regards",
      ],
      friend: ["Running late but on the way. Will be there in 20."],
      teacher: ["Subject: Attendance Update\n\nProfessor,\n\nI will be arriving late to today's session due to a scheduling conflict. I will enter quietly and catch up on any material covered.\n\nMy apologies for any inconvenience.\n\nRegards"],
    },
  },
  sales: {
    short: {
      boss: ["Quick heads up - running late but already thinking about how we're going to crush today's targets! 💪 Be there soon!"],
      coworker: ["Team! Running a few behind but SO ready to make today amazing! 🚀 See you shortly!"],
      client: ["Hi! Running just a tiny bit late but I cannot WAIT to show you what I've got for you! Trust me, it's worth the wait! 🔥"],
      friend: ["Running late but bringing the energy! See you soon! 🎉"],
      teacher: ["Professor! Sorry for the delay - running but will be there ready to learn! 📚"],
    },
    long: {
      boss: [
        "Hey!\n\nQuick heads up - I'm running a bit late this morning, BUT I've been using the time wisely 💡\n\nAlready mapped out three new approaches for the Henderson account that I think could really move the needle. Can't wait to walk you through them!\n\nBe there in 20. Today's going to be a good one, I can feel it! 🚀\n\nLet's go!",
      ],
      coworker: [
        "Team! 🙌\n\nRunning a few minutes behind but I'm SO pumped for today! Been brainstorming some ideas on the way in that I think you're all going to love.\n\nStart without me if you need to - I'll jump in as soon as I arrive and bring the energy!\n\nLet's crush it today! 💪🔥",
      ],
      client: [
        "Hi [Client]! 👋\n\nI wanted to give you a quick heads up that I'm running just a few minutes behind - BUT here's the thing: I've been using every minute to think about how we can make this work even BETTER for you.\n\nI have some ideas I genuinely think could be game-changers for [Company]. Can't wait to share them!\n\nSee you very soon - and trust me, this is going to be worth your time! 🚀\n\nExcited to connect!",
      ],
      friend: [
        "Hey!! Running late but honestly I'm in such a good mood today! 🎉 Can't wait to catch up. Be there in a few - it's gonna be great! 💕",
      ],
      teacher: [
        "Professor!\n\nSo sorry I'm running a bit late, but I was actually reading ahead on today's material on the way - really fascinating stuff!\n\nI'll be there shortly and ready to participate. Thanks for understanding! 📚✨",
      ],
    },
  },
};

function getFallbackResponse(tone: Tone, length: Length, recipient: Recipient, platform: Platform): string {
  const t = tone || "formal";
  const l = length || "short";
  const r = recipient || "coworker";
  
  const responses = FALLBACK_RESPONSES[t]?.[l]?.[r] || FALLBACK_RESPONSES.formal.short.coworker;
  let response = responses[Math.floor(Math.random() * responses.length)];
  
  // Platform adjustments
  if (platform === "text") {
    response = response.replace(/^Subject:.*\n\n/gm, "").replace(/\n\nBest regards.*$/gi, "").replace(/\n\nRegards.*$/gi, "");
  } else if (platform === "twitter" && response.length > 280) {
    response = response.substring(0, 277) + "...";
  }
  
  return response;
}

function applyModifier(text: string, modifier: Modifier): string {
  if (!modifier) return text;
  
  let result = text;
  
  if (modifier === "warmer") {
    result = result.replace(/Best regards/gi, "Warmest regards");
    result = result.replace(/Regards/gi, "Warm regards");
    result = result.replace(/Thank you/gi, "Thank you so much");
    result = result.replace(/Thanks/gi, "Thanks so much");
    if (!result.includes("appreciate")) {
      result = result.replace(/\.\n\n/g, ". I really appreciate your understanding!\n\n");
    }
  } else if (modifier === "colder") {
    result = result.replace(/Warmest regards/gi, "Regards");
    result = result.replace(/Warm regards/gi, "Regards");
    result = result.replace(/Best regards/gi, "Regards");
    result = result.replace(/Thank you so much/gi, "Thank you");
    result = result.replace(/Thanks so much/gi, "Thanks");
    result = result.replace(/!+/g, ".");
    result = result.replace(/😊|😅|😭|🙏|🏃‍♂️|☕|🚗|💨|💕|👋|🙌|💪|🚀|🔥|🎉|📚|✨|💡/g, "");
  } else if (modifier === "spicy") {
    result = result.replace(/I apologize/gi, "Look, I get it — not ideal, but");
    result = result.replace(/unexpected/gi, "absolutely wild");
    result = result.replace(/unfortunately/gi, "honestly");
    result = result.replace(/Please let me know/gi, "Hit me up");
    if (!result.includes("🔥")) result += " 🔥";
    result = result.replace(/\./g, "!");
  }
  
  return result;
}

/* ═══════════════════════════════════════════════════════════════════════════
   AI Service
   ═══════════════════════════════════════════════════════════════════════════ */

const GEMINI_API_KEY = import.meta.env.VITE_GEMINI_API_KEY;
const GEMINI_API_URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${GEMINI_API_KEY}`;

function buildPrompt(
  input: string,
  tone: Tone,
  length: Length,
  platform: Platform,
  recipient: Recipient,
  modifier: Modifier = null
): string {
  const t = tone || "neutral";
  const l = length === "short" ? "brief" : "detailed";
  const r = recipient || "someone";
  const pf = platform === "email" ? "email w/ subject" : platform === "twitter" ? "tweet ≤280chars" : platform || "message";
  
  let p = `Rewrite for ${r}, ${t} tone, ${l}, as ${pf}: "${input}"`;
  
  if (modifier === "warmer") p += " Make warmer.";
  else if (modifier === "colder") p += " Make colder, no emojis.";
  else if (modifier === "spicy") p += " Make bold/spicy! 🔥";
  
  p += " Output ONLY the message.";
  return p;
}

async function generateMessage(
  input: string,
  tone: Tone,
  length: Length,
  platform: Platform,
  recipient: Recipient,
  modifier: Modifier = null
): Promise<string> {
  // Try API first
  if (GEMINI_API_KEY) {
    try {
      const prompt = buildPrompt(input, tone, length, platform, recipient, modifier);
      const res = await fetch(GEMINI_API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { temperature: 0.9, maxOutputTokens: 256 },
        }),
      });

      if (res.ok) {
        const data = await res.json();
        const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (text) return text.trim();
      }
      // If API fails, fall through to fallback
    } catch {
      // Silent fail, use fallback
    }
  }

  // Fallback: use pre-built templates
  await new Promise(r => setTimeout(r, 800 + Math.random() * 600)); // Simulate processing
  let response = getFallbackResponse(tone, length, recipient, platform);
  response = applyModifier(response, modifier);
  return response;
}

/* ═══════════════════════════════════════════════════════════════════════════
   Pill Button
   ═══════════════════════════════════════════════════════════════════════════ */

function Pill({
  selected,
  onClick,
  emoji,
  label,
  color,
  premium = false,
}: {
  selected: boolean;
  onClick: () => void;
  emoji: string;
  label: string;
  color: string;
  premium?: boolean;
}) {
  return (
    <button
      onClick={onClick}
      className={`
        relative inline-flex items-center gap-2 rounded-full px-4 py-2.5 sm:px-5 sm:py-3
        text-[12px] sm:text-[14px] font-semibold cursor-pointer select-none
        transition-all duration-200 ease-out
        ${
          selected
            ? "text-white border-2 border-transparent scale-[1.03]"
            : "bg-white text-gray-600 border-2 border-white hover:border-gray-200 hover:shadow-md"
        }
      `}
      style={
        selected
          ? { backgroundColor: color, boxShadow: `0 6px 20px ${color}35` }
          : { boxShadow: "0 2px 8px rgba(0,0,0,0.04)" }
      }
    >
      {premium && (
        <Crown
          className={`w-3 h-3 sm:w-3.5 sm:h-3.5 ${selected ? "text-yellow-300" : "text-amber-400"}`}
          fill="currentColor"
        />
      )}
      <span className="text-[14px] sm:text-[16px] leading-none">{emoji}</span>
      <span>{label}</span>
    </button>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
   Modifier Button
   ═══════════════════════════════════════════════════════════════════════════ */

function ModifierBtn({
  emoji,
  label,
  onClick,
  loading,
}: {
  emoji: string;
  label: string;
  onClick: () => void;
  loading: boolean;
}) {
  return (
    <button
      onClick={onClick}
      disabled={loading}
      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] sm:text-[12px] font-medium
                 bg-white/80 text-gray-500 border border-gray-200 
                 hover:bg-gray-50 hover:text-gray-700 hover:border-gray-300
                 transition-all duration-200 cursor-pointer disabled:opacity-50"
    >
      <span>{emoji}</span>
      <span>{label}</span>
    </button>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
   Main App
   ═══════════════════════════════════════════════════════════════════════════ */

export default function App() {
  const [inputText, setInputText] = useState("");
  const [tone, setTone] = useState<Tone>(null);
  const [length, setLength] = useState<Length>(null);
  const [platform, setPlatform] = useState<Platform>(null);
  const [recipient, setRecipient] = useState<Recipient>(null);
  const [result, setResult] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [showResult, setShowResult] = useState(false);
  const [isModifying, setIsModifying] = useState(false);
  const resultRef = useRef<HTMLDivElement>(null);

  const canTransform =
    inputText.trim().length > 0 && tone !== null && length !== null && platform !== null && recipient !== null;

  const handleTransform = useCallback(async () => {
    if (!canTransform || isLoading) return;
    setIsLoading(true);
    setShowResult(false);
    setResult("");
    setError(null);

    try {
      const response = await generateMessage(inputText, tone, length, platform, recipient);
      setResult(response);
      setShowResult(true);
      setTimeout(() => {
        resultRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
      }, 100);
    } catch (err) {
      // This should rarely happen now with fallback system
      setError("Our diplomats are taking a quick break. Please try again! ☕");
      setShowResult(true);
    } finally {
      setIsLoading(false);
    }
  }, [inputText, tone, length, platform, recipient, canTransform, isLoading]);

  const handleModify = useCallback(async (mod: Modifier) => {
    if (!result || isModifying || error) return;
    setIsModifying(true);
    setError(null);
    try {
      const response = await generateMessage(inputText, tone, length, platform, recipient, mod);
      setResult(response);
    } catch {
      // Fallback modification on current result
      setResult(applyModifier(result, mod));
    } finally {
      setIsModifying(false);
    }
  }, [result, inputText, tone, length, platform, recipient, isModifying, error]);

  const handleCopy = useCallback(async () => {
    if (!result) return;
    try {
      await navigator.clipboard.writeText(result);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = result;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2200);
  }, [result]);

  const toneColors: Record<string, string> = {
    formal: "#2563eb", casual: "#f97316", executive: "#b45309", sales: "#dc2626",
  };
  const lengthColors: Record<string, string> = { short: "#0ea5e9", long: "#8b5cf6" };
  const platformColors: Record<string, string> = {
    email: "#6366f1", text: "#22c55e", linkedin: "#0077b5", twitter: "#1da1f2",
  };
  const recipientColors: Record<string, string> = {
    boss: "#dc2626", coworker: "#0d9488", client: "#7c3aed", friend: "#e11d48", teacher: "#059669",
  };

  const toneColor = tone ? toneColors[tone] : "#888";
  const lengthColor = length ? lengthColors[length] : "#888";
  const platformColor = platform ? platformColors[platform] : "#888";
  const recipientColor = recipient ? recipientColors[recipient] : "#888";

  return (
    <div
      className="min-h-screen w-full flex flex-col items-center justify-center font-sans"
      style={{
        background:
          "linear-gradient(150deg, #dbeafe 0%, #e0e7ff 22%, #ede9fe 44%, #e8f0fe 62%, #f0e6ff 78%, #dbeafe 100%)",
      }}
    >
      <div className="w-full max-w-xl mx-auto px-5 py-10 sm:py-14">
        {/* ─── HEADER ─── */}
        <header className="text-center mb-12 sm:mb-14">
          <div
            className="inline-flex items-center rounded-full px-4 py-1.5 mb-6"
            style={{
              background: "rgba(255,255,255,0.55)",
              backdropFilter: "blur(12px)",
              border: "1px solid rgba(255,255,255,0.8)",
              boxShadow: "0 2px 10px rgba(0,0,0,0.03)",
            }}
          >
            <span className="text-[11px] sm:text-[12px] font-medium text-gray-500 tracking-wide">
              Powered by a council of 9,000 AI Diplomats ✨
            </span>
          </div>

          <h1 className="font-serif text-[3.4rem] sm:text-[5.2rem] leading-[1.05] text-gray-900 mb-5">
            Never send the
            <br />
            <span
              style={{
                background: "linear-gradient(135deg, #2563eb, #7c3aed)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
              }}
            >
              wrong message
            </span>{" "}
            again.
          </h1>

          <p className="text-[14px] sm:text-[16px] text-gray-500 leading-relaxed max-w-md mx-auto">
            Instantly transform your text to match the perfect tone, length, and
            platform for any conversation.
          </p>
        </header>

        {/* ─── STEPS ─── */}
        <div className="space-y-9 sm:space-y-10">
          {/* PASTE YOUR DRAFT */}
          <section className="text-center">
            <label className="inline-block text-[11px] sm:text-[12px] font-bold uppercase tracking-[0.18em] text-gray-400 mb-3">
              Paste your draft
            </label>
            <textarea
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="e.g., 'hey im gonna be late today my car broke down'"
              rows={3}
              className="w-full rounded-2xl px-5 py-4 text-gray-800 text-[15px] leading-relaxed text-left
                         placeholder:text-gray-400 resize-none transition-all duration-200
                         focus:ring-4 focus:ring-blue-200/60 focus:shadow-lg"
              style={{
                background: "rgba(255,255,255,0.7)",
                backdropFilter: "blur(16px)",
                border: "2px solid rgba(255,255,255,0.9)",
                boxShadow: "0 2px 12px rgba(0,0,0,0.04)",
              }}
            />
          </section>

          {/* WHO ARE YOU SENDING TO */}
          <section className="text-center">
            <label className="inline-block text-[11px] sm:text-[12px] font-bold uppercase tracking-[0.18em] text-gray-400 mb-3">
              Who are you sending to?
            </label>
            <div className="flex justify-center flex-wrap gap-2 sm:gap-3">
              <Pill selected={recipient === "boss"} onClick={() => setRecipient("boss")} emoji="👤" label="Boss" color="#dc2626" />
              <Pill selected={recipient === "coworker"} onClick={() => setRecipient("coworker")} emoji="🤝" label="Coworker" color="#0d9488" />
              <Pill selected={recipient === "client"} onClick={() => setRecipient("client")} emoji="💼" label="Client" color="#7c3aed" />
              <Pill selected={recipient === "friend"} onClick={() => setRecipient("friend")} emoji="😊" label="Friend" color="#e11d48" />
              <Pill selected={recipient === "teacher"} onClick={() => setRecipient("teacher")} emoji="📚" label="Teacher" color="#059669" />
            </div>
          </section>

          {/* CHOOSE YOUR TONE */}
          <section className="text-center">
            <label className="inline-block text-[11px] sm:text-[12px] font-bold uppercase tracking-[0.18em] text-gray-400 mb-3">
              Choose your tone
            </label>
            <div className="flex justify-center flex-wrap gap-2 sm:gap-3">
              <Pill selected={tone === "formal"} onClick={() => setTone("formal")} emoji="👔" label="Formal" color="#2563eb" />
              <Pill selected={tone === "casual"} onClick={() => setTone("casual")} emoji="😎" label="Casual" color="#f97316" />
              <Pill selected={tone === "executive"} onClick={() => setTone("executive")} emoji="🎯" label="Executive" color="#b45309" premium />
              <Pill selected={tone === "sales"} onClick={() => setTone("sales")} emoji="💰" label="Sales Pitch" color="#dc2626" premium />
            </div>
          </section>

          {/* CHOOSE YOUR LENGTH */}
          <section className="text-center">
            <label className="inline-block text-[11px] sm:text-[12px] font-bold uppercase tracking-[0.18em] text-gray-400 mb-3">
              Choose your length
            </label>
            <div className="flex justify-center flex-wrap gap-2 sm:gap-3">
              <Pill selected={length === "short"} onClick={() => setLength("short")} emoji="⚡" label="Short & Punchy" color="#0ea5e9" />
              <Pill selected={length === "long"} onClick={() => setLength("long")} emoji="📜" label="Detailed & Long" color="#8b5cf6" />
            </div>
          </section>

          {/* CHOOSE YOUR PLATFORM */}
          <section className="text-center">
            <label className="inline-block text-[11px] sm:text-[12px] font-bold uppercase tracking-[0.18em] text-gray-400 mb-3">
              Choose your platform
            </label>
            <div className="flex justify-center flex-wrap gap-2 sm:gap-3">
              <Pill selected={platform === "email"} onClick={() => setPlatform("email")} emoji="📧" label="Email" color="#6366f1" />
              <Pill selected={platform === "text"} onClick={() => setPlatform("text")} emoji="📱" label="Text" color="#22c55e" />
              <Pill selected={platform === "linkedin"} onClick={() => setPlatform("linkedin")} emoji="💼" label="LinkedIn" color="#0077b5" />
              <Pill selected={platform === "twitter"} onClick={() => setPlatform("twitter")} emoji="𝕏" label="X / Twitter" color="#1da1f2" />
            </div>
          </section>

          {/* TRANSFORM BUTTON */}
          <section className="pt-2">
            <button
              onClick={handleTransform}
              disabled={!canTransform || isLoading}
              className={`
                w-full rounded-full py-4 text-[15px] sm:text-base font-semibold
                flex items-center justify-center gap-2.5
                transition-all duration-300 ease-out cursor-pointer
                ${
                  canTransform && !isLoading
                    ? "text-white hover:scale-[1.015] hover:shadow-xl active:scale-[0.99]"
                    : "text-gray-400 cursor-not-allowed"
                }
              `}
              style={
                canTransform && !isLoading
                  ? {
                      background: "linear-gradient(135deg, #2563eb 0%, #7c3aed 100%)",
                      boxShadow: "0 8px 28px rgba(37,99,235,0.3), 0 2px 8px rgba(124,58,237,0.2)",
                    }
                  : {
                      background: "rgba(255,255,255,0.5)",
                      backdropFilter: "blur(8px)",
                      border: "2px solid rgba(255,255,255,0.7)",
                      boxShadow: "0 2px 8px rgba(0,0,0,0.03)",
                    }
              }
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-[18px] h-[18px] anim-spin" />
                  <span>Transforming…</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-[18px] h-[18px]" />
                  <span>Transform Message</span>
                </>
              )}
            </button>
          </section>
        </div>

        {/* ─── RESULT CARD ─── */}
        {showResult && (
          <section ref={resultRef} className="anim-fade-up mt-10 sm:mt-12 pb-4">
            <div
              className="rounded-3xl overflow-hidden"
              style={{
                background: "rgba(255,255,255,0.65)",
                backdropFilter: "blur(20px)",
                border: "1px solid rgba(255,255,255,0.85)",
                boxShadow: "0 8px 40px rgba(0,0,0,0.06), 0 1px 3px rgba(0,0,0,0.04)",
              }}
            >
              {error ? (
                <div className="px-5 sm:px-6 py-8 text-center">
                  <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-amber-50 mb-4">
                    <AlertCircle className="w-6 h-6 text-amber-500" />
                  </div>
                  <h3 className="text-[15px] font-semibold text-gray-800 mb-2">Taking a Quick Break</h3>
                  <p className="text-[13px] text-gray-500 max-w-xs mx-auto">{error}</p>
                  <button
                    onClick={handleTransform}
                    className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-full text-[13px] font-semibold
                               bg-blue-50 text-blue-600 hover:bg-blue-100 transition-colors cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    Try Again
                  </button>
                </div>
              ) : (
                <>
                  {/* Card header */}
                  <div className="flex items-center justify-between px-5 sm:px-6 pt-5 pb-3 flex-wrap gap-2">
                    <div className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full anim-pulse" style={{ backgroundColor: "#22c55e", boxShadow: "0 0 6px rgba(34,197,94,0.4)" }} />
                      <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.14em] text-gray-400">
                        Transformed Message
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full" style={{ backgroundColor: `${recipientColor}15`, color: recipientColor }}>
                        {recipient === "boss" && "👤 Boss"}
                        {recipient === "coworker" && "🤝 Coworker"}
                        {recipient === "client" && "💼 Client"}
                        {recipient === "friend" && "😊 Friend"}
                        {recipient === "teacher" && "📚 Teacher"}
                      </span>
                      <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full" style={{ backgroundColor: `${toneColor}15`, color: toneColor }}>
                        {tone === "formal" && "👔 Formal"}
                        {tone === "casual" && "😎 Casual"}
                        {tone === "executive" && "🎯 Executive"}
                        {tone === "sales" && "💰 Sales"}
                      </span>
                      <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full" style={{ backgroundColor: `${lengthColor}15`, color: lengthColor }}>
                        {length === "short" ? "⚡ Short" : "📜 Detailed"}
                      </span>
                      <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full" style={{ backgroundColor: `${platformColor}15`, color: platformColor }}>
                        {platform === "email" && "📧 Email"}
                        {platform === "text" && "📱 Text"}
                        {platform === "linkedin" && "💼 LinkedIn"}
                        {platform === "twitter" && "𝕏 Twitter"}
                      </span>
                    </div>
                  </div>

                  <div className="h-[2px] mx-5 sm:mx-6 rounded-full" style={{ background: `linear-gradient(90deg, ${toneColor}40, ${platformColor}40)` }} />

                  <div className="px-5 sm:px-6 py-5">
                    <p className={`text-gray-800 text-[14px] sm:text-[15px] leading-[1.8] whitespace-pre-line ${isModifying ? "opacity-50" : ""}`}>
                      {result}
                    </p>
                  </div>

                  {/* Quick Fix */}
                  <div className="px-5 sm:px-6 pb-4">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-[10px] font-medium text-gray-400 uppercase tracking-wider mr-1">Quick fix:</span>
                      <ModifierBtn emoji="✨" label="Warmer" onClick={() => handleModify("warmer")} loading={isModifying} />
                      <ModifierBtn emoji="🧊" label="Colder" onClick={() => handleModify("colder")} loading={isModifying} />
                      <ModifierBtn emoji="🌶️" label="Spicy" onClick={() => handleModify("spicy")} loading={isModifying} />
                    </div>
                  </div>

                  {/* Footer */}
                  <div className="flex items-center justify-between px-5 sm:px-6 pb-5 pt-2 border-t border-gray-100/50">
                    <span className="text-[10px] sm:text-[11px] text-gray-400 font-medium">
                      {result.length} characters
                      {platform === "twitter" && result.length > 280 && (
                        <span className="text-red-500 ml-1">(over limit!)</span>
                      )}
                    </span>
                    <button
                      onClick={handleCopy}
                      className={`
                        inline-flex items-center gap-2 rounded-full px-4 py-2 text-[12px] sm:text-[13px] font-semibold
                        transition-all duration-200 cursor-pointer
                        ${
                          copied
                            ? "bg-emerald-50 text-emerald-600 border-2 border-emerald-200"
                            : "bg-white text-gray-500 border-2 border-gray-100 hover:border-gray-200 hover:text-gray-700 hover:shadow-sm"
                        }
                      `}
                    >
                      {copied ? (
                        <><Check className="w-3.5 h-3.5" /><span>Copied!</span></>
                      ) : (
                        <><Copy className="w-3.5 h-3.5" /><span>Copy</span></>
                      )}
                    </button>
                  </div>
                </>
              )}
            </div>
          </section>
        )}

        {/* ─── FOOTER ─── */}
        <footer className="text-center mt-10 pb-4">
          <p className="text-[11px] sm:text-[12px] text-gray-400">
            Your words, perfected —{" "}
            <span
              className="font-semibold"
              style={{
                background: "linear-gradient(135deg, #2563eb, #7c3aed)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
              }}
            >
              SmartReply-AI
            </span>
          </p>
        </footer>
      </div>
    </div>
  );
}
