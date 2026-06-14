import React, { useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import { motion, AnimatePresence } from "framer-motion";
import {
  Activity,
  AlertTriangle,
  Brain,
  CircuitBoard,
  Droplets,
  Gauge,
  HeartPulse,
  Lock,
  Microscope,
  Pill,
  RadioTower,
  RefreshCcw,
  ShieldCheck,
  Stethoscope,
  Syringe,
  Zap,
  FlaskConical,
  Database,
  Cpu,
  Cloud,
  Dog,
  UserRound,
  Dumbbell,
  Hospital,
  Ribbon
} from "lucide-react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ComposedChart,
  Legend,
  Line,
  LineChart,
  Radar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  ResponsiveContainer,
  Scatter,
  ScatterChart,
  Tooltip,
  XAxis,
  YAxis,
  ZAxis,
  Cell
} from "recharts";
import "./styles.css";

const twinProfiles = {
  frailty: {
    label: "Frail older adult",
    icon: UserRound,
    subtitle: "Low intake, low reserve, dehydration risk",
    glucoseBase: 78,
    hydration: 0.58,
    amino: 0.36,
    hypo: 1.25,
    dehydration: 1.3,
    lactate: 0.9,
    absorption: 0.04,
    glucoseSensitivity: 1.0,
    dailyLimit: 6,
    accent: "#22c55e"
  },
  hypoglycemia: {
    label: "Hypoglycaemia risk",
    icon: AlertTriangle,
    subtitle: "Recurrent glucose dips and impaired buffering",
    glucoseBase: 82,
    hydration: 0.74,
    amino: 0.62,
    hypo: 1.6,
    dehydration: 0.85,
    lactate: 0.95,
    absorption: 0.055,
    glucoseSensitivity: 1.15,
    dailyLimit: 6,
    accent: "#f97316"
  },
  exercise: {
    label: "Exercise or field stress",
    icon: Dumbbell,
    subtitle: "Activity depletion, lactate rise, dehydration",
    glucoseBase: 92,
    hydration: 0.7,
    amino: 0.65,
    hypo: 1.1,
    dehydration: 1.35,
    lactate: 1.65,
    absorption: 0.06,
    glucoseSensitivity: 1.05,
    dailyLimit: 5,
    accent: "#06b6d4"
  },
  postop: {
    label: "Post-operative recovery",
    icon: Hospital,
    subtitle: "Inflammation, poor intake, slow recovery",
    glucoseBase: 96,
    hydration: 0.66,
    amino: 0.42,
    hypo: 0.9,
    dehydration: 1.1,
    lactate: 1.2,
    absorption: 0.035,
    glucoseSensitivity: 0.9,
    dailyLimit: 5,
    accent: "#8b5cf6"
  },
  cancer: {
    label: "Cancer poor-intake risk",
    icon: Ribbon,
    subtitle: "Catabolic stress and early cachexia risk",
    glucoseBase: 86,
    hydration: 0.62,
    amino: 0.3,
    hypo: 1.15,
    dehydration: 1.15,
    lactate: 1.35,
    absorption: 0.04,
    glucoseSensitivity: 0.95,
    dailyLimit: 5,
    accent: "#ec4899"
  },
  veterinary: {
    label: "Veterinary or working mammal",
    icon: Dog,
    subtitle: "Monitored recovery or working-animal resilience",
    glucoseBase: 88,
    hydration: 0.66,
    amino: 0.58,
    hypo: 1.05,
    dehydration: 1.45,
    lactate: 1.55,
    absorption: 0.05,
    glucoseSensitivity: 1.0,
    dailyLimit: 5,
    accent: "#14b8a6"
  }
};

const stateColours = {
  Stable: "#22c55e",
  "Falling glucose": "#f97316",
  "Catabolic stress": "#ef4444",
  "Dehydration/electrolyte stress": "#0ea5e9",
  "Exercise depletion": "#8b5cf6",
  "Recovery/post-illness": "#64748b",
  "Frailty/low intake": "#a855f7"
};

const references = [
  {
    title: "Continuous glucose monitoring and wearable devices in vulnerable older adults",
    journal: "Journal of Diabetes Science and Technology",
    link: "https://pubmed.ncbi.nlm.nih.gov/36351548/"
  },
  {
    title: "Wearable lactate and glucose monitoring",
    journal: "Biosensors",
    link: "https://pmc.ncbi.nlm.nih.gov/articles/PMC11886925/"
  },
  {
    title: "Closed-loop insulin delivery and artificial pancreas systems",
    journal: "Diabetologia",
    link: "https://pmc.ncbi.nlm.nih.gov/articles/PMC9780196/"
  },
  {
    title: "Model predictive control for artificial pancreas systems",
    journal: "Journal of Diabetes Science and Technology",
    link: "https://pmc.ncbi.nlm.nih.gov/articles/PMC6760658/"
  },
  {
    title: "Regulatory requirements for wearable sensors",
    journal: "Frontiers in Bioengineering and Biotechnology",
    link: "https://pmc.ncbi.nlm.nih.gov/articles/PMC6857326/"
  },
  {
    title: "Cybersecurity vulnerabilities in medical devices",
    journal: "Medical Devices: Evidence and Research",
    link: "https://pmc.ncbi.nlm.nih.gov/articles/PMC4516335/"
  }
];

function clamp(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v));
}

function circadian(t) {
  return Math.sin((2 * Math.PI * t) / 1440);
}

function mealEffect(t) {
  const meals = [
    [480, 34],
    [780, 30],
    [1140, 26]
  ];
  let e = 0;
  for (const [mt, amp] of meals) {
    if (t >= mt) {
      const x = t - mt;
      const tau = 95;
      e += amp * (x / tau) * Math.exp(1 - x / tau);
    }
  }
  return e;
}

function activityProfile(t, mode) {
  let base = 0.08 + 0.08 * Math.max(0, circadian(t));
  if (mode === "exercise" || mode === "veterinary") {
    if ((t >= 560 && t <= 720) || (t >= 930 && t <= 1050)) base += 0.55;
  } else if (mode === "hypoglycemia") {
    if (t >= 600 && t <= 720) base += 0.22;
  } else {
    if (t >= 600 && t <= 690) base += 0.12;
  }
  return clamp(base + 0.02 * Math.sin(t / 21), 0, 1);
}

function classify(row) {
  if (row.hydration < 0.52 || row.sodium > 146 || row.potassium < 3.45) return "Dehydration/electrolyte stress";
  if (row.activity > 0.65 && (row.lactate > 2.4 || row.glucose < 82)) return "Exercise depletion";
  if (row.glucose < 72) return "Falling glucose";
  if (row.amino < 0.34 && row.activity < 0.2) return "Frailty/low intake";
  if (row.lactate > 2.1 && row.amino < 0.45) return "Catabolic stress";
  if (row.temperature > 37.25 && row.hrv < 36) return "Recovery/post-illness";
  return "Stable";
}

function mpcDecision(row, microdosesToday, lastDoseStep, step, profile) {
  const reasons = [];
  if (row.glucose > 145) reasons.push("High glucose gate");
  if (row.sodium > 148) reasons.push("High sodium gate");
  if (row.potassium < 3.3) reasons.push("Low potassium clinical gate");
  if (row.pH < 7.28 || row.pH > 7.48) reasons.push("Acid-base gate");
  if (microdosesToday >= profile.dailyLimit) reasons.push("Daily dose limit");
  if (step - lastDoseStep < 6) reasons.push("Lockout active");

  if (reasons.length) {
    if (row.glucose < 60) return { action: "Escalate", dose: 0, reasons };
    return { action: "Safety lockout", dose: 0, reasons };
  }

  const predictedMinGlucose =
    row.glucose -
    7 * profile.hypo -
    12 * row.activity +
    (row.hydration < 0.55 ? -3 : 0) +
    (row.amino < 0.35 ? -4 : 0);

  const predictedHydration = row.hydration - 0.045 * profile.dehydration * (0.4 + row.activity);

  let noDoseRisk = 0;
  if (predictedMinGlucose < 78) noDoseRisk += (78 - predictedMinGlucose) ** 2 * 0.08;
  if (predictedHydration < 0.6) noDoseRisk += (0.6 - predictedHydration) ** 2 * 300;
  if (row.lactate > 2.4) noDoseRisk += 4;

  const doseCost = 4;
  const doseBenefit = row.glucose < 85 || predictedMinGlucose < 75 || row.hydration < 0.58 ? 14 : 0;

  if (row.glucose < 60) return { action: "Deliver microdose", dose: 1.0, reasons: [] };
  if (doseBenefit > doseCost && noDoseRisk > 4) return { action: "Deliver microdose", dose: row.glucose < 68 ? 1.0 : 0.5, reasons: [] };
  if (predictedMinGlucose < 78 || predictedHydration < 0.58) return { action: "Alert / oral intake", dose: 0, reasons: [] };
  return { action: "No action", dose: 0, reasons: [] };
}

function simulate(profileKey, fault = "none", hours = 36) {
  const profile = twinProfiles[profileKey];
  let glucose = profile.glucoseBase;
  let hydration = profile.hydration;
  let amino = profile.amino;
  let glucoseDepot = 0;
  let waterDepot = 0;
  let microdosesToday = 0;
  let lastDoseStep = -999;
  let currentDay = 0;
  const rows = [];
  const dt = 5;
  const steps = Math.floor((hours * 60) / dt);

  for (let step = 0; step < steps; step++) {
    const minute = step * dt;
    const day = Math.floor(minute / 1440);
    if (day !== currentDay) {
      currentDay = day;
      microdosesToday = 0;
    }
    const t = minute % 1440;
    const activity = activityProfile(t, profileKey);
    const illness = profileKey === "postop" || profileKey === "cancer" ? 1 : 0;
    const meals = mealEffect(t);

    glucose += -0.035 * dt * profile.hypo - 0.13 * dt * activity * profile.hypo + 0.018 * meals + 0.006 * (profile.glucoseBase - glucose);
    hydration += -0.002 * dt * profile.dehydration * (0.25 + activity) + 0.0006 * dt;
    amino += -0.001 * dt * (profileKey === "cancer" ? 1.7 : profileKey === "postop" ? 1.45 : 1.0) + (meals > 6 ? 0.0005 * dt : 0);

    let lactate = 1.05 + 2.2 * activity * profile.lactate + 0.55 * illness + 0.1 * Math.sin(step / 13);
    let ketones = 0.2 + Math.max(0, 85 - glucose) * 0.018 + Math.max(0, 0.55 - amino) * 0.5;
    let sodium = 140 + Math.max(0, 0.65 - hydration) * 10;
    let potassium = 4.15 - Math.max(0, 0.52 - hydration) * 0.8 + activity * 0.1;
    let chloride = 102 + Math.max(0, 0.65 - hydration) * 6;
    let pH = 7.4 - Math.max(0, lactate - 1.8) * 0.016;
    let heartRate = 68 + 45 * activity + Math.max(0, 0.58 - hydration) * 24 + illness * 9;
    let hrv = 58 - 24 * activity - Math.max(0, 0.58 - hydration) * 28 - illness * 12;
    let temperature = 36.75 + 0.22 * circadian(t) + illness * 0.3 + activity * 0.22;
    let spo2 = 98 - illness * 1.1 - activity * 0.4;

    let sensedGlucose = glucose;
    if (fault === "cgm_false_low" && step > 80 && step < 130) sensedGlucose -= 25;
    if (fault === "cgm_false_high" && step > 80 && step < 130) sensedGlucose += 30;
    if (fault === "hydration_dropout" && step > 90 && step < 135) hydration = Math.max(hydration, 0.56);

    let sensed = {
      glucose: clamp(sensedGlucose, 45, 190),
      lactate: clamp(lactate, 0.4, 8),
      ketones: clamp(ketones, 0.05, 4),
      sodium: clamp(sodium, 132, 153),
      potassium: clamp(potassium, 2.8, 5.6),
      chloride: clamp(chloride, 94, 114),
      hydration: clamp(hydration, 0.2, 1),
      pH: clamp(pH, 7.22, 7.52),
      amino: clamp(amino, 0.05, 1),
      heartRate: clamp(heartRate, 45, 170),
      hrv: clamp(hrv, 8, 110),
      temperature: clamp(temperature, 35.5, 39.5),
      spo2: clamp(spo2, 88, 100),
      activity: clamp(activity, 0, 1),
      sleep: t >= 1320 || t <= 360 ? 0.82 : 0.48
    };

    const state = classify(sensed);
    let decision = mpcDecision(sensed, microdosesToday, lastDoseStep, step, profile);

    if (fault === "cyber_spoof" && step === 105) {
      decision = { action: "Cyber spoof blocked", dose: 0, reasons: ["Unsigned dose command blocked"] };
    }
    if (fault === "pump_occlusion" && decision.dose > 0) {
      decision = { ...decision, action: "Pump occlusion detected", dose: 0, reasons: ["Delivery confirmation failed"] };
    }
    if (fault === "pump_overdelivery" && decision.dose > 0) {
      decision = { ...decision, dose: decision.dose * 1.5, reasons: ["Overdelivery detected by dose sensor"] };
    }

    glucoseDepot += decision.dose * 1.0;
    waterDepot += decision.dose * 1.0;

    const absorbedGlucose = glucoseDepot * (1 - Math.exp(-profile.absorption * dt));
    const absorbedWater = waterDepot * (1 - Math.exp(-0.055 * dt));
    glucoseDepot -= absorbedGlucose;
    waterDepot -= absorbedWater;

    if (decision.dose > 0) {
      microdosesToday += 1;
      lastDoseStep = step;
    }

    glucose += absorbedGlucose * 9.0 * profile.glucoseSensitivity;
    hydration += absorbedWater * 0.035;
    sodium += -absorbedWater * 0.18;
    potassium += absorbedWater * 0.05;
    chloride += -absorbedWater * 0.08;
    lactate -= absorbedGlucose > 0 ? 0.03 : 0;
    heartRate -= absorbedWater > 0 ? 0.25 : 0;
    hrv += absorbedWater > 0 ? 0.25 : 0;

    glucose = clamp(glucose, 45, 190);
    hydration = clamp(hydration, 0.2, 1);
    amino = clamp(amino, 0.05, 1);

    const atp =
      0.34 * (glucose / 100) +
      0.18 * hydration +
      0.15 * amino +
      0.16 * (spo2 / 100) +
      0.17 * (hrv / 70);

    const stress =
      0.3 * Math.max(0, (80 - glucose) / 40) +
      0.2 * Math.max(0, (0.62 - hydration) / 0.42) +
      0.18 * Math.min(lactate / 5, 1.5) +
      0.16 * Math.max(0, (95 - spo2) / 10) +
      0.16 * Math.max(0, (55 - hrv) / 55);

    rows.push({
      step,
      minute,
      hour: minute / 60,
      glucose: Number(glucose.toFixed(1)),
      sensedGlucose: Number(sensed.glucose.toFixed(1)),
      lactate: Number(lactate.toFixed(2)),
      ketones: Number(ketones.toFixed(2)),
      sodium: Number(sodium.toFixed(1)),
      potassium: Number(potassium.toFixed(2)),
      chloride: Number(chloride.toFixed(1)),
      hydration: Number(hydration.toFixed(3)),
      pH: Number(pH.toFixed(3)),
      amino: Number(amino.toFixed(3)),
      heartRate: Number(heartRate.toFixed(1)),
      hrv: Number(hrv.toFixed(1)),
      temperature: Number(temperature.toFixed(2)),
      spo2: Number(spo2.toFixed(1)),
      activity: Number(activity.toFixed(2)),
      sleep: Number(sensed.sleep.toFixed(2)),
      state,
      action: decision.action,
      dose: Number(decision.dose.toFixed(2)),
      reasons: decision.reasons.join("; "),
      glucoseDepot: Number(glucoseDepot.toFixed(3)),
      waterDepot: Number(waterDepot.toFixed(3)),
      atp: Number(clamp(atp, 0, 1.5).toFixed(3)),
      stress: Number(clamp(stress, 0, 1.5).toFixed(3))
    });
  }
  return rows;
}

function StatCard({ icon: Icon, label, value, sub, tone = "blue" }) {
  return (
    <motion.div className={`stat-card tone-${tone}`} whileHover={{ y: -4, scale: 1.01 }}>
      <div className="stat-icon"><Icon size={22} /></div>
      <div>
        <p>{label}</p>
        <strong>{value}</strong>
        <span>{sub}</span>
      </div>
    </motion.div>
  );
}

function FlowNode({ icon: Icon, title, text, active, colour }) {
  return (
    <motion.div
      className={`flow-node ${active ? "active" : ""}`}
      animate={{ scale: active ? 1.05 : 1, boxShadow: active ? `0 0 35px ${colour}55` : "0 10px 30px rgba(15,23,42,0.08)" }}
      transition={{ duration: 0.5 }}
      style={{ "--node-colour": colour }}
    >
      <Icon size={26} />
      <h3>{title}</h3>
      <p>{text}</p>
    </motion.div>
  );
}

function ClosedLoopGraphic({ tick }) {
  const phase = tick % 6;
  const nodes = [
    [Activity, "Sense", "Patch streams molecular and physiological signals", "#22c55e"],
    [Brain, "Interpret", "AI classifies bioenergetic state", "#3b82f6"],
    [CircuitBoard, "Decide", "MPC predicts risk and applies safety gates", "#8b5cf6"],
    [Droplets, "Deliver", "Restricted glucose-electrolyte microdose", "#f59e0b"],
    [Zap, "Restore", "ATP, hydration and stress signals improve", "#14b8a6"],
    [RefreshCcw, "Repeat", "Feedback updates digital twin", "#ef4444"]
  ];
  return (
    <div className="loop-wrap">
      <motion.div className="loop-ring" animate={{ rotate: 360 }} transition={{ duration: 18, repeat: Infinity, ease: "linear" }} />
      <div className="loop-grid">
        {nodes.map(([Icon, title, text, colour], i) => (
          <FlowNode key={title} icon={Icon} title={title} text={text} colour={colour} active={phase === i} />
        ))}
      </div>
    </div>
  );
}

function TwinSelector({ selected, onSelect }) {
  return (
    <div className="twins-grid">
      {Object.entries(twinProfiles).map(([key, profile]) => {
        const Icon = profile.icon;
        const active = selected === key;
        return (
          <motion.button
            className={`twin-card ${active ? "selected" : ""}`}
            onClick={() => onSelect(key)}
            key={key}
            whileHover={{ y: -5 }}
            style={{ "--accent": profile.accent }}
          >
            <Icon size={26} />
            <strong>{profile.label}</strong>
            <span>{profile.subtitle}</span>
          </motion.button>
        );
      })}
    </div>
  );
}

function SystemChart({ data }) {
  return (
    <div className="chart-card">
      <div className="chart-head">
        <h3>Closed-loop trajectory</h3>
        <p>Vertical dose spikes show restricted rescue microdelivery.</p>
      </div>
      <ResponsiveContainer width="100%" height={330}>
        <ComposedChart data={data}>
          <CartesianGrid strokeDasharray="3 3" opacity={0.25} />
          <XAxis dataKey="hour" tickFormatter={(v) => `${Math.round(v)}h`} />
          <YAxis yAxisId="left" domain={[40, 160]} />
          <YAxis yAxisId="right" orientation="right" domain={[0, 1.3]} />
          <Tooltip />
          <Legend />
          <Area yAxisId="left" dataKey="glucose" name="Glucose mg/dL" fill="#3b82f6" stroke="#2563eb" fillOpacity={0.14} />
          <Line yAxisId="right" type="monotone" dataKey="hydration" name="Hydration index" stroke="#06b6d4" strokeWidth={2} dot={false} />
          <Line yAxisId="right" type="monotone" dataKey="atp" name="ATP proxy" stroke="#22c55e" strokeWidth={2} dot={false} />
          <Line yAxisId="right" type="monotone" dataKey="stress" name="Stress signal" stroke="#ef4444" strokeWidth={2} dot={false} />
          <Bar yAxisId="right" dataKey="dose" name="Microdose units" fill="#f59e0b" barSize={8} />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}

function SensorRadar({ latest }) {
  const radarData = [
    { signal: "Glucose", value: clamp(latest.glucose / 110, 0, 1.2) },
    { signal: "Hydration", value: latest.hydration },
    { signal: "Amino reserve", value: latest.amino },
    { signal: "Oxygen", value: latest.spo2 / 100 },
    { signal: "HRV", value: clamp(latest.hrv / 70, 0, 1.2) },
    { signal: "Low lactate", value: clamp(1 - latest.lactate / 5, 0, 1.1) }
  ];
  return (
    <div className="chart-card">
      <div className="chart-head">
        <h3>Bioenergetic resilience radar</h3>
        <p>Integrated molecular and physiological resilience signals.</p>
      </div>
      <ResponsiveContainer width="100%" height={310}>
        <RadarChart data={radarData}>
          <PolarGrid />
          <PolarAngleAxis dataKey="signal" />
          <PolarRadiusAxis domain={[0, 1.2]} />
          <Radar dataKey="value" stroke="#8b5cf6" fill="#8b5cf6" fillOpacity={0.28} />
          <Tooltip />
        </RadarChart>
      </ResponsiveContainer>
    </div>
  );
}

function StateStack({ data }) {
  const counts = Object.keys(stateColours).map((s) => ({ state: s, minutes: data.filter((d) => d.state === s).length * 5 }));
  return (
    <div className="chart-card">
      <div className="chart-head">
        <h3>Bioenergetic state burden</h3>
        <p>Minutes spent in each interpreted state.</p>
      </div>
      <ResponsiveContainer width="100%" height={280}>
        <BarChart data={counts}>
          <CartesianGrid strokeDasharray="3 3" opacity={0.25} />
          <XAxis dataKey="state" angle={-25} textAnchor="end" height={90} />
          <YAxis />
          <Tooltip />
          <Bar dataKey="minutes">
            {counts.map((entry) => <Cell key={entry.state} fill={stateColours[entry.state]} />)}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

function PKVisual({ data }) {
  const doseIndex = data.findIndex((d) => d.dose > 0);
  const slice = data.slice(Math.max(0, doseIndex - 4), Math.min(data.length, doseIndex + 60));
  return (
    <div className="chart-card">
      <div className="chart-head">
        <h3>PK absorption and depot dynamics</h3>
        <p>One-compartment absorption after restricted glucose-electrolyte microdelivery.</p>
      </div>
      <ResponsiveContainer width="100%" height={280}>
        <LineChart data={slice}>
          <CartesianGrid strokeDasharray="3 3" opacity={0.25} />
          <XAxis dataKey="hour" tickFormatter={(v) => `${v.toFixed(1)}h`} />
          <YAxis />
          <Tooltip />
          <Legend />
          <Line type="monotone" dataKey="glucoseDepot" name="Glucose depot" stroke="#f97316" strokeWidth={2} dot={false} />
          <Line type="monotone" dataKey="waterDepot" name="Water depot" stroke="#06b6d4" strokeWidth={2} dot={false} />
          <Line type="monotone" dataKey="dose" name="Dose input" stroke="#111827" strokeWidth={2} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

function FaultPanel({ twin }) {
  const faults = ["none", "cgm_false_low", "cgm_false_high", "hydration_dropout", "pump_occlusion", "pump_overdelivery", "cyber_spoof"];
  const rows = faults.map((f) => {
    const d = simulate(twin, f, 24);
    return {
      fault: f.replaceAll("_", " "),
      minGlucose: Math.min(...d.map((x) => x.glucose)),
      maxGlucose: Math.max(...d.map((x) => x.glucose)),
      minutesBelow70: d.filter((x) => x.glucose < 70).length * 5,
      doseEvents: d.filter((x) => x.dose > 0).length,
      lockouts: d.filter((x) => x.action.includes("lockout") || x.action.includes("blocked")).length
    };
  });

  return (
    <div className="chart-card">
      <div className="chart-head">
        <h3>Fault injection and cyber-risk simulation</h3>
        <p>Stress tests for false sensors, pump faults, lockouts and spoofed commands.</p>
      </div>
      <ResponsiveContainer width="100%" height={310}>
        <BarChart data={rows}>
          <CartesianGrid strokeDasharray="3 3" opacity={0.25} />
          <XAxis dataKey="fault" angle={-20} textAnchor="end" height={80} />
          <YAxis />
          <Tooltip />
          <Legend />
          <Bar dataKey="minutesBelow70" name="Minutes below 70" fill="#ef4444" />
          <Bar dataKey="doseEvents" name="Dose events" fill="#f59e0b" />
          <Bar dataKey="lockouts" name="Lockout / blocked" fill="#3b82f6" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

function SafetyMatrix() {
  const risks = [
    ["Overdelivery", "Hyperglycaemia or electrolyte disturbance", "MPC constraints, dose lockout, daily limits"],
    ["Underdelivery", "Missed rescue or persistent low-energy state", "Delivery confirmation, alerts, escalation"],
    ["False sensor low", "Unnecessary delivery", "Multimodal confirmation and high-glucose gate"],
    ["False sensor high", "Missed rescue", "Trend analysis, caregiver escalation"],
    ["Cyber spoofing", "Unauthorised dose command", "Signed commands, edge safety policy"],
    ["Alarm fatigue", "Ignored alerts", "Tiered alerts, caregiver routing, training"]
  ];
  return (
    <div className="safety-grid">
      {risks.map(([hazard, harm, control]) => (
        <motion.div className="safety-card" key={hazard} whileHover={{ y: -4 }}>
          <ShieldCheck size={24} />
          <h4>{hazard}</h4>
          <p><b>Potential harm:</b> {harm}</p>
          <p><b>Control:</b> {control}</p>
        </motion.div>
      ))}
    </div>
  );
}

function LiveMoleculeStrip({ latest }) {
  const molecules = [
    ["Glucose", `${latest.glucose} mg/dL`, "hex"],
    ["Lactate", `${latest.lactate} mmol/L`, "tri"],
    ["Ketones", `${latest.ketones} mmol/L`, "ring"],
    ["Na⁺ / K⁺", `${latest.sodium}/${latest.potassium}`, "ion"],
    ["pH", latest.pH, "ph"],
    ["Amino reserve", latest.amino, "chain"]
  ];
  return (
    <div className="molecule-strip">
      {molecules.map(([name, value, cls], idx) => (
        <motion.div className="molecule-card" key={name} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: idx * 0.05 }}>
          <div className={`molecule ${cls}`}>
            <span></span><span></span><span></span>
          </div>
          <div>
            <p>{name}</p>
            <strong>{value}</strong>
          </div>
        </motion.div>
      ))}
    </div>
  );
}

function App() {
  const [selectedTwin, setSelectedTwin] = useState("frailty");
  const [fault, setFault] = useState("none");
  const [dark, setDark] = useState(false);
  const [tick, setTick] = useState(0);

  const data = useMemo(() => simulate(selectedTwin, fault, 36), [selectedTwin, fault]);
  const latest = data[data.length - 1];
  const profile = twinProfiles[selectedTwin];
  const doseEvents = data.filter((d) => d.dose > 0).length;
  const minGlucose = Math.min(...data.map((d) => d.glucose));
  const minutesBelow70 = data.filter((d) => d.glucose < 70).length * 5;
  const minHydration = Math.min(...data.map((d) => d.hydration));
  const lastState = latest.state;
  const lastAction = latest.action;

  React.useEffect(() => {
    const id = setInterval(() => setTick((t) => t + 1), 1500);
    return () => clearInterval(id);
  }, []);

  return (
    <div className={`app ${dark ? "dark" : ""}`}>
      <header className="hero">
        <div className="hero-bg" />
        <nav>
          <div className="brand">
            <motion.div className="brand-orb" animate={{ scale: [1, 1.12, 1] }} transition={{ repeat: Infinity, duration: 2.5 }} />
            <span>BioDrip</span>
          </div>
          <div className="nav-actions">
            <select value={fault} onChange={(e) => setFault(e.target.value)}>
              <option value="none">No fault</option>
              <option value="cgm_false_low">CGM false low</option>
              <option value="cgm_false_high">CGM false high</option>
              <option value="hydration_dropout">Hydration dropout</option>
              <option value="pump_occlusion">Pump occlusion</option>
              <option value="pump_overdelivery">Pump overdelivery</option>
              <option value="cyber_spoof">Cyber spoof attempt</option>
            </select>
            <button onClick={() => setDark((v) => !v)}>{dark ? "Light mode" : "Dark mode"}</button>
          </div>
        </nav>

        <div className="hero-content">
          <motion.div initial={{ opacity: 0, y: 22 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }}>
            <div className="eyebrow"><Microscope size={16} /> Closed-loop metabolic rescue platform</div>
            <h1>BioDrip: programmable bioenergetic support before metabolic collapse.</h1>
            <p>
              A simulated wearable platform that senses multimodal metabolic stress, interprets bioenergetic state,
              predicts risk using an MPC-style controller, delivers restricted glucose-electrolyte microdoses, restores
              molecular balance, and repeats through continuous feedback.
            </p>
            <div className="hero-buttons">
              <a href="#simulator">Open simulator</a>
              <a href="#safety" className="secondary">Safety and regulation</a>
            </div>
          </motion.div>

          <motion.div className="device-card" initial={{ opacity: 0, scale: 0.92 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.7, delay: 0.15 }}>
            <div className="skin">
              <div className="patch">
                <div className="patch-screen">
                  <span>BioDrip</span>
                  <strong>{latest.glucose}</strong>
                  <small>mg/dL</small>
                </div>
                <motion.div className="pulse" animate={{ scale: [1, 1.7], opacity: [0.5, 0] }} transition={{ repeat: Infinity, duration: 2 }} />
              </div>
            </div>
            <div className="payload">
              <Droplets size={24} />
              <div>
                <p>Generation 1 payload</p>
                <b>Glucose + Na⁺ + K⁺ + Cl⁻ + H₂O</b>
              </div>
            </div>
          </motion.div>
        </div>
      </header>

      <main>
        <section className="notice">
          <Lock size={22} />
          <div>
            <strong>Restricted rescue boundary</strong>
            <p>BioDrip is modelled as a safety-bounded metabolic rescue system, not complete nutrition replacement, not consumer enhancement, and not unsupervised dosing.</p>
          </div>
        </section>

        <section className="section">
          <div className="section-head">
            <span>Programme architecture</span>
            <h2>Sense → Interpret → Decide → Deliver → Restore → Repeat</h2>
          </div>
          <ClosedLoopGraphic tick={tick} />
        </section>

        <section id="simulator" className="section">
          <div className="section-head">
            <span>Digital twin selection</span>
            <h2>Choose a use-case and run the closed-loop simulation</h2>
          </div>
          <TwinSelector selected={selectedTwin} onSelect={setSelectedTwin} />
        </section>

        <section className="metrics-grid">
          <StatCard icon={Gauge} label="Minimum glucose" value={`${minGlucose.toFixed(1)} mg/dL`} sub="Safety-critical trajectory marker" tone={minGlucose < 70 ? "red" : "green"} />
          <StatCard icon={Droplets} label="Microdose events" value={doseEvents} sub={`Daily cap: ${profile.dailyLimit}`} tone="amber" />
          <StatCard icon={HeartPulse} label="Minimum hydration" value={minHydration.toFixed(2)} sub="Fluid-stability marker" tone={minHydration < 0.55 ? "red" : "blue"} />
          <StatCard icon={Brain} label="Current state" value={lastState} sub={`Action: ${lastAction}`} tone="purple" />
        </section>

        <section className="section two-col">
          <SystemChart data={data} />
          <SensorRadar latest={latest} />
        </section>

        <section className="section">
          <LiveMoleculeStrip latest={latest} />
        </section>

        <section className="section two-col">
          <StateStack data={data} />
          <PKVisual data={data} />
        </section>

        <section className="section glass-panel">
          <div className="section-head">
            <span>AI + MPC layer</span>
            <h2>How the controller thinks</h2>
          </div>
          <div className="controller-grid">
            <div>
              <Cpu size={28} />
              <h3>Prediction horizon</h3>
              <p>The controller estimates whether glucose and hydration will cross safety thresholds within the next simulation window.</p>
            </div>
            <div>
              <ShieldCheck size={28} />
              <h3>Safety gates</h3>
              <p>Dose delivery is blocked by high glucose, abnormal electrolytes, acid-base risk, daily dose limits, and lockout windows.</p>
            </div>
            <div>
              <Syringe size={28} />
              <h3>Restricted microdelivery</h3>
              <p>The delivery decision is limited to small glucose-electrolyte rescue units, never complete nutrition replacement.</p>
            </div>
            <div>
              <RadioTower size={28} />
              <h3>Escalation</h3>
              <p>Unsafe or unresolved states trigger user, caregiver, clinician, or veterinary escalation pathways.</p>
            </div>
          </div>
        </section>

        <section id="safety" className="section two-col">
          <FaultPanel twin={selectedTwin} />
          <div className="chart-card">
            <div className="chart-head">
              <h3>Regulatory foundation</h3>
              <p>Safety, cybersecurity, human factors and quality systems are design requirements, not afterthoughts.</p>
            </div>
            <div className="foundation-grid">
              <div><Database size={24} /><span>Data governance</span></div>
              <div><Cpu size={24} /><span>Edge computing</span></div>
              <div><Cloud size={24} /><span>Cloud analytics</span></div>
              <div><ShieldCheck size={24} /><span>Safety case</span></div>
              <div><Stethoscope size={24} /><span>Clinician dashboard</span></div>
              <div><FlaskConical size={24} /><span>Validation studies</span></div>
            </div>
          </div>
        </section>

        <section className="section">
          <div className="section-head">
            <span>Risk controls</span>
            <h2>Safety case matrix</h2>
          </div>
          <SafetyMatrix />
        </section>

        <section className="section refs">
          <div className="section-head">
            <span>PubMed-indexed scientific foundation</span>
            <h2>References embedded in the programme design</h2>
          </div>
          <div className="refs-grid">
            {references.map((ref) => (
              <a key={ref.title} href={ref.link} target="_blank" rel="noreferrer">
                <b>{ref.title}</b>
                <span>{ref.journal}</span>
              </a>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}

createRoot(document.getElementById("root")).render(<App />);
