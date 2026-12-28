import Link from 'next/link';
import { Contact } from '@/components/home/Contact';
import { education, projects, skills, type Project } from '@/components/home/content';
import { Header } from '@/components/home/Header';
import { Hero } from '@/components/home/Hero';
import { Reveal, Section } from '@/components/home/Section';
import { SectionNav } from '@/components/home/SectionNav';
import { Year } from '@/components/Year';

export default function HomePage() {
  return (
    <SectionNav>
      <Header />
      <main>
        <Hero />
        <Section id="about" number="01" title="About me">
          <Reveal className="card">
            <p>I&apos;m a student at Douglas College in New Westminster, BC, and I like turning small ideas into things people can use, like a hotel booking database and a monitor tester. I work with Java, Python, C++ and C#, and I&apos;m learning more with every project.</p>
            <p>Away from the keyboard I enjoy fishing, hiking and kayaking, and I&apos;m into movies, video games and cooking.</p>
          </Reveal>
        </Section>
        <Section id="projects" number="02" title="Projects">
          <div className="grid two">{projects.map(p => <ProjectCard key={p.title} {...p} />)}</div>
        </Section>
        <Section id="skills" number="03" title="Skills"><Rows rows={skills} /></Section>
        <Section id="education" number="04" title="Education"><Rows rows={education} /></Section>
        <Section id="contact" number="05" title="Contacts" center><Contact /></Section>
      </main>
      {/* Bait for bots. It must stay a plain link: next/link would open it in advance and set the bait cookie. */}
      {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
      <div hidden><a href="/vault/records/" rel="nofollow">records</a></div>
      <footer className="bar-b">[ © <span id="yr"><Year built={new Date().getFullYear()} /></span> Sepehr ]</footer>
    </SectionNav>
  );
}

function ProjectCard({ title, kind, text, tags, wide, link }: Project) {
  return (
    <Reveal className={wide ? 'card wide' : 'card'}>
      <h3 className="pix">{title}</h3>
      <p className="kind">{'// '}{kind}</p>
      <p>{text}</p>
      <div className="tags">{tags.map(t => <span key={t} className="chip">{t}</span>)}</div>
      {link && (
        <div className="links">
          {link.newTab
            ? <a href={link.href} target="_blank" rel="noopener noreferrer">{link.label} <b title="Opens in a new tab">↗</b></a>
            : <Link href={link.href} prefetch={false}>{link.label} <b>»</b></Link>}
        </div>
      )}
    </Reveal>
  );
}

function Rows({ rows }: { rows: string[][] }) {
  return (
    <Reveal className="card">
      {rows.map(([name, value]) => <div key={name} className="row"><span>{name}</span><span>{value}</span></div>)}
    </Reveal>
  );
}
