import { Accordion } from '@/components/Accordion';
import { Badge } from '@/components/Badge';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { CodeBlock } from '@/components/CodeBlock';
import { ExternalLink } from '@/components/ExternalLink';
import { Checkbox, TextField } from '@/components/Field';
import { Icon, type IconName } from '@/components/Icon';
import { icons } from '@/components/Icon/icons';
import { MediaFrame } from '@/components/MediaFrame';
import { Section } from '@/components/Section';
import { SectionHeading } from '@/components/SectionHeading';
import { Tab, TabList, TabPanel, Tabs } from '@/components/Tabs';
import { Tag } from '@/components/Tag';
import { faq } from '@/content/faq';
import styles from './UiPage.module.css';

/** Dev-only gallery of every UI primitive. Route: /_ui */
export function UiPage() {
  return (
    <main>
      <Section>
        <SectionHeading
          as="h1"
          eyebrow="Dev only"
          title="UI components"
          lead="Every primitive from Phase 4, in its main states."
        />
      </Section>

      <Section spacing="md" aria-labelledby="buttons">
        <h2 id="buttons" className={styles.h}>
          Buttons
        </h2>
        <div className="cluster">
          <Button size="sm" iconEnd={<Icon name="download" />}>
            Download
          </Button>
          <Button iconEnd={<Icon name="download" />}>Download for macOS</Button>
          <Button size="lg" iconStart={<Icon name="apple" />}>
            Download for Apple Silicon
          </Button>
          <Button variant="secondary" href="/download">
            All downloads
          </Button>
          <Button
            variant="ghost"
            href="https://github.com/multigravity/multigravity"
            iconEnd={<Icon name="arrow-up-right" />}
          >
            View on GitHub
          </Button>
          <Button disabled>Disabled</Button>
        </div>
      </Section>

      <Section spacing="md" aria-labelledby="icons">
        <h2 id="icons" className={styles.h}>
          Icons
        </h2>
        <ul role="list" className={styles.icons}>
          {(Object.keys(icons) as IconName[]).map((name) => (
            <li key={name} className={styles.iconCell}>
              <Icon name={name} size={24} />
              <code className="t-xs t-muted">{name}</code>
            </li>
          ))}
        </ul>
      </Section>

      <Section spacing="md" aria-labelledby="labels">
        <h2 id="labels" className={styles.h}>
          Badges and tags
        </h2>
        <div className="cluster">
          <Badge>New</Badge>
          <Badge tone="accent">Beta</Badge>
          <Badge tone="outline">Demo build</Badge>
          <Tag>.dmg</Tag>
          <Tag icon={<Icon name="linux" />}>AppImage</Tag>
          <Tag>v1.1.0</Tag>
        </div>
      </Section>

      <Section spacing="md" aria-labelledby="cards">
        <h2 id="cards" className={styles.h}>
          Cards and media
        </h2>
        <div className={styles.cards}>
          <Card>
            <h3>Surface card</h3>
            <p className="t-muted">Soft grey fill.</p>
          </Card>
          <Card tone="outline" interactive>
            <h3>Outline card</h3>
            <p className="t-muted">Lifts on hover.</p>
          </Card>
          <MediaFrame caption="MediaFrame, 16 / 10" tone="inverse">
            <div className={styles.placeholder} />
          </MediaFrame>
        </div>
      </Section>

      <Section spacing="md" aria-labelledby="tabs">
        <h2 id="tabs" className={styles.h}>
          Tabs and code
        </h2>
        <Tabs defaultValue="mac">
          <TabList label="Operating system">
            <Tab value="mac" icon={<Icon name="apple" />}>
              macOS
            </Tab>
            <Tab value="windows" icon={<Icon name="windows" />}>
              Windows
            </Tab>
            <Tab value="linux" icon={<Icon name="linux" />}>
              Linux
            </Tab>
          </TabList>
          <TabPanel value="mac" className={styles.panel}>
            <CodeBlock code="open MultiGravity-1.1.0-arm64.dmg" title="Terminal" prompt />
          </TabPanel>
          <TabPanel value="windows" className={styles.panel}>
            <CodeBlock code=".\MultiGravity-Setup-1.1.0-x64.exe" title="PowerShell" />
          </TabPanel>
          <TabPanel value="linux" className={styles.panel}>
            <CodeBlock
              code={
                'chmod +x MultiGravity-1.1.0-x86_64.AppImage\n./MultiGravity-1.1.0-x86_64.AppImage'
              }
              title="AppImage"
              prompt
            />
          </TabPanel>
        </Tabs>
      </Section>

      <Section spacing="md" width="narrow" aria-labelledby="faq">
        <h2 id="faq" className={styles.h}>
          Accordion
        </h2>
        <Accordion
          exclusive
          items={faq.slice(0, 3).map((item, i) => ({
            id: String(i),
            title: item.question,
            content: <p>{item.answer}</p>,
          }))}
        />
      </Section>

      <Section spacing="md" width="narrow" aria-labelledby="forms">
        <h2 id="forms" className={styles.h}>
          Form fields and links
        </h2>
        <div className="stack">
          <TextField label="Email" type="email" placeholder="you@example.com" hint="Hint text." />
          <TextField label="Email (error)" type="email" error="Enter a valid email address." />
          <Checkbox label="Product updates" defaultChecked />
          <p>
            Read the{' '}
            <ExternalLink href="https://github.com/multigravity/multigravity">docs</ExternalLink>.
          </p>
        </div>
      </Section>

      <Section tone="inverse" inset aria-labelledby="inverse">
        <SectionHeading
          id="inverse"
          eyebrow="Inverse"
          title="Everything adapts to the dark band"
          actions={
            <>
              <Button iconEnd={<Icon name="download" />}>Download</Button>
              <Button variant="secondary">Learn more</Button>
            </>
          }
        />
      </Section>
    </main>
  );
}
