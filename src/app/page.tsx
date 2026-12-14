"use client";

import { useEffect, useRef, useState } from "react";
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  ArrowUpRight,
  Mail,
  Plus,
} from "lucide-react";
import { FaGithub, FaXTwitter } from "react-icons/fa6";
import Image from "next/image";
import { portfolio } from "@/data/portfolio";
import { education } from "@/data/education";
import { projects } from "@/data/projects";
import { social, socialLinks } from "@/data/social";
import Thread from "./thread";

const chapters = ["Profile", "Education", "Focus", "Selected work", "Flight"];
const ids = [
  "home",
  "about",
  "education",
  "focus",
  ...projects.map((p) => p.id),
  "flight",
  "contact",
];
const num = (n: number) => String(n).padStart(2, "0");
const flightStep = ids.indexOf("flight");
const chapter = (step: number) =>
  step >= flightStep ? chapters.length : Math.min(step, 4);
const projectCount = num(projects.length);
function Sound({ step }: { step: number }) {
  const audio = useRef<AudioContext | null>(null);
  const [playing, setPlaying] = useState(false);
  useEffect(
    () => () => {
      void audio.current?.close();
    },
    [],
  );
  useEffect(() => {
    const ctx = audio.current;
    if (!ctx || !playing) return;
    const bell = ctx.createOscillator(),
      volume = ctx.createGain(),
      now = ctx.currentTime;
    bell.frequency.value = [220, 330, 440, 493.88, 659.25][step % 5];
    volume.gain.setValueAtTime(0, now);
    volume.gain.linearRampToValueAtTime(0.042, now + 0.08);
    volume.gain.exponentialRampToValueAtTime(0.0001, now + 2);
    bell.connect(volume).connect(ctx.destination);
    bell.start();
    bell.stop(now + 2);
  }, [step, playing]);
  async function toggle() {
    if (!audio.current) {
      const ctx = (audio.current = new AudioContext());
      const gain = ctx.createGain();
      gain.gain.value = 0;
      gain.connect(ctx.destination);
      [110, 164.81, 220.22, 277.18, 329.63].forEach((frequency, i) => {
        const tone = ctx.createOscillator(),
          volume = ctx.createGain(),
          wave = ctx.createOscillator(),
          depth = ctx.createGain();
        tone.frequency.value = frequency;
        volume.gain.value = depth.gain.value = 0.027 / (1 + i);
        wave.frequency.value = 0.045 + i * 0.023;
        wave.connect(depth).connect(volume.gain);
        tone.connect(volume).connect(gain);
        wave.start();
        tone.start();
      });
      gain.gain.linearRampToValueAtTime(1, ctx.currentTime + 1);
    }
    if (playing) await audio.current.suspend();
    else await audio.current.resume();
    setPlaying(!playing);
  }
  return (
    <button id="sound" aria-pressed={playing} onClick={toggle}>
      <span className="bars">
        {[6, 13, 20, 10, 15, 6].map((h, i) => (
          <i key={i} style={{ height: h, animationDelay: -i * 0.17 + "s" }} />
        ))}
      </span>
      Sound {playing ? "on" : "off"}
    </button>
  );
}

export default function Home() {
  const [showVideo, setShowVideo] = useState(false);
  const [step, setStep] = useState(0),
    [selected, setSelected] = useState(0),
    [expanded, setExpanded] = useState(false);
  const [entered, setEntered] = useState(false),
    [ready, setReady] = useState(false);
  const modal = useRef<HTMLDialogElement>(null);
  const active = chapter(step),
    project = projects[selected];
  function jump(i: number) {
    document.getElementById(ids[i])?.scrollIntoView();
  }
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (!entered || e.altKey || e.ctrlKey || e.metaKey) return;
      if (e.key === "Escape") setExpanded(false);
      const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
      if (d) {
        if (modal.current?.open)
          setSelected((i) => (i + d + projects.length) % projects.length);
        else jump(step + d);
      }
    };
    addEventListener("keydown", key);
    return () => removeEventListener("keydown", key);
  }, [step, entered]);
  function enter(sound: boolean) {
    if (sound) document.getElementById("sound")?.click();
    setEntered(true);
  }
  return (
    <>
      <Thread
        onStep={setStep}
        onReady={setReady}
        active={entered && !showVideo}
      />
      {!entered && (
        <div className="gate" role="dialog" aria-label="Enter portfolio">
          <div>{ready ? "Best with headphones" : "Loading the journey"}</div>
          <div className="load">
            <i />
          </div>
          <div>
            <button disabled={!ready} onClick={() => enter(true)}>
              Enter with sound
            </button>
            <button disabled={!ready} onClick={() => enter(false)}>
              Enter muted
            </button>
          </div>
        </div>
      )}
      <div inert={!entered}>
        <header>
          <a className="brand" href="#home">
            <Image width={32} height={32} src={portfolio.profilePhoto} alt="" />
            Yashraj Singh
          </a>
          <output>
            {num(active)} <span>/</span> {num(chapters.length)}
          </output>
          <Sound step={step} />
          <button
            className="index"
            aria-expanded={expanded}
            onClick={() => setExpanded(!expanded)}
          >
            Index <Plus />
          </button>
        </header>
        <nav className={expanded ? "expanded" : ""} aria-label="Chapter index">
          {chapters.map((title, i) => (
            <a
              key={title}
              href={"#" + ids[i < 4 ? i + 1 : flightStep]}
              aria-current={i + 1 === active ? "location" : undefined}
              onClick={() => {
                setExpanded(false);
              }}
            >
              <span>{num(i + 1)}</span>
              {title}
            </a>
          ))}
        </nav>
        <main id="main">
          {ids.map((id, i) => (
            <div className="stop" id={id} key={id} />
          ))}
          <div className="story">
            <section>
              <h1>
                Yashraj Singh — AI engineer and software developer in India.
              </h1>
            </section>
            <section className="profile">
              <Image
                src={portfolio.profilePhoto}
                width={256}
                height={256}
                className="profilePhoto"
                alt={portfolio.name}
              />
              <small>01　 /　 Profile</small>
              <h2>Yashraj Singh</h2>
              <p>
                I’m a Computer Science student in Kolkata, India, specialising
                in Artificial Intelligence and Machine Learning. I build
                intelligent systems and the software that puts them to work.
              </p>
            </section>
            <section>
              <small>02　 /　 Education</small>
              <h2>My path</h2>
              <p>
                {education[2].degree} · {education[2].year}
                <br />
                {portfolio.field}
                <br />
                {portfolio.university}
              </p>
              <div className="grades">
                {[...education].reverse().map((e) => (
                  <div key={e.level}>
                    {e.score}
                    <span>{e.degree ? "Overall GPA" : e.level}</span>
                  </div>
                ))}
              </div>
              <aside>{education[0].institution} · Classes 10 & 12</aside>
            </section>
            <section>
              <small>03　 /　 Focus</small>
              <h2>
                From model
                <br />
                to production
              </h2>
              <p>
                My work spans deep learning, software engineering and the
                infrastructure behind intelligent systems.
              </p>
              <aside>{portfolio.keywords.join("　·　")}</aside>
            </section>
            {projects.map((p, i) => (
              <section key={p.id} className="work">
                <div className="film-slot">
                  <button
                    className="film"
                    onClick={() => {
                      setSelected(i);
                      setShowVideo(true);
                      modal.current?.showModal();
                    }}
                    aria-label={"Explore " + p.name}
                  >
                    <video
                      muted
                      loop
                      playsInline
                      preload="none"
                      poster={"/films/" + p.id + ".jpg"}
                      src={"/films/" + p.id + ".mp4"}
                    />
                    <span>
                      View project <ArrowUpRight />
                    </span>
                  </button>
                </div>
                <div className="caption">
                  <small>
                    04　 /　 Selected work　 {p.index} of {projectCount}
                  </small>
                  <h2>{p.name}</h2>
                  <p>{p.tagline}</p>
                </div>
              </section>
            ))}
            <section>
              <small>05　 /　 Flight</small>
              <h2>What’s next?</h2>
              <p>
                I’m exploring how to take AI experiments from an idea to a
                working product. Have a project in mind?
              </p>
              <a href="#contact">
                Get in touch <ArrowDown />
              </a>
            </section>
            <section className="end">
              <small>AI Engineer　 ·　 Kolkata, India</small>
              <h2>
                Let’s build
                <br />
                something.
              </h2>
              <a href={"mailto:" + portfolio.email}>
                {portfolio.email} <ArrowUpRight />
              </a>
              <footer>
                {socialLinks.slice(1).map((l) => (
                  <a key={l.label} href={l.href} target="_blank" rel="noopener">
                    {l.label}
                    <ArrowUpRight />
                  </a>
                ))}
              </footer>
            </section>
          </div>
        </main>
        <div className="rail" aria-hidden>
          <i />
        </div>
        <button
          className="cue"
          onClick={() => jump(step === 10 ? 0 : step + 1)}
        >
          {step === 10 ? "Begin again" : "Scroll"}
          {step === 10 ? <ArrowUp /> : <i />}
        </button>
        <div className="shortcuts">
          <a
            className="social-icon"
            href={social.x}
            target="_blank"
            rel="noopener"
            aria-label="X (Twitter)"
          >
            <FaXTwitter aria-hidden />
          </a>
          <a
            className="social-icon"
            href={social.github}
            target="_blank"
            rel="noopener"
            aria-label="GitHub"
          >
            <FaGithub aria-hidden />
          </a>
          <a
            className="social-icon"
            href={"mailto:" + social.email}
            aria-label="Email Yashraj"
          >
            <Mail aria-hidden />
          </a>
          <a href={step === 10 ? "#home" : "#contact"}>
            {step === 10 ? "Back to top" : "Contact me"} <ArrowUpRight />
          </a>
        </div>
      </div>
      <dialog
        ref={modal}
        aria-label={project.name}
        onClose={() => setShowVideo(false)}
      >
        <button
          className="close"
          aria-label="Close"
          onClick={() => modal.current?.close()}
        >
          <Plus />
        </button>
        {showVideo && (
          <video
            key={project.id}
            poster={"/films/" + project.id + ".jpg"}
            autoPlay
            muted
            playsInline
            loop
            controls
            src={"/films/" + project.id + ".mp4"}
          />
        )}
        <div className="details" key={project.id + "-details"}>
          <small>
            {project.index} / {projectCount}
          </small>
          <h2>{project.name}</h2>
          <p>{project.description}</p>
          <aside>{project.tech.join(" · ")}</aside>
          <footer>
            <a href={project.repo} target="_blank" rel="noopener">
              GitHub <ArrowUpRight />
            </a>
            {project.demo && (
              <a href={project.demo} target="_blank" rel="noopener">
                Live demo <ArrowUpRight />
              </a>
            )}
          </footer>
          <footer>
            <button
              aria-label="Previous project"
              onClick={() =>
                setSelected((selected + projects.length - 1) % projects.length)
              }
            >
              <ArrowLeft />
            </button>
            <button
              aria-label="Next project"
              onClick={() => setSelected((selected + 1) % projects.length)}
            >
              <ArrowRight />
            </button>
          </footer>
        </div>
      </dialog>
      <svg className="pointer-wake" aria-hidden="true">
        <path />
        <path />
      </svg>
      <div className="cursor" aria-hidden="true" />
    </>
  );
}
