import { AppBar, MarketingFooter, Sizer } from '@/components'
import React, { PropsWithChildren } from 'react'
import { Link, LinkProps } from 'react-router'
import manifest from './../../manifest.json'
import type { SongMetadata } from './../../types'
import { Article, CaptionedImage } from './components'
import { slugify } from './utils'

function SidebarLink({ children }: PropsWithChildren<{ children: string }>) {
  return (
    <a className="hover:text-purple-hover" href={`#${slugify(children)}`}>
      {children}
    </a>
  )
}

export default function AboutPage() {
  return (
    <div className="relative">
      <title>O aplikaci</title>
      <AppBar />
      <div className="md:bg-purple-lightest">
        <div className="mx-auto flex max-w-(--breakpoint-lg)">
          <div className="sticky top-0 hidden max-h-screen p-8 md:block">
            <section className="mx-auto flex flex-col">
              <h2 className="text-3xl">O aplikaci</h2>
              <Sizer height={32} />
              <ul className="flex flex-col gap-5 text-xl whitespace-nowrap">
                <li>
                  <SidebarLink>Co to je</SidebarLink>
                </li>
                <li>
                  <SidebarLink>Jak začít</SidebarLink>
                </li>
                <li>
                  <SidebarLink>Výběr hudby</SidebarLink>
                </li>
                <li>
                  <SidebarLink>Podporované prohlížeče</SidebarLink>
                </li>
                <li>
                  <SidebarLink>Plány</SidebarLink>
                </li>
                <li>
                  <SidebarLink>Zpětná vazba</SidebarLink>
                </li>
                <li>
                  <SidebarLink>Doporučené klávesy</SidebarLink>
                </li>
                <li>
                  <SidebarLink>Zdroje</SidebarLink>
                </li>
              </ul>
            </section>
          </div>
          <div className="mx-auto my-8 w-full flex-1 bg-white p-8 text-base">
            <div className="mx-auto flex max-w-prose flex-col gap-12">
              <WhatSection />
              <GettingStarted />
              <MusicSelectionSection />
              <BrowserCompatibilitySection />
              <RoadmapSection />
              <FeedbackSection />
              <ProductRecommendations />
              <AttributionsSection />
            </div>
          </div>
        </div>
      </div>
      <MarketingFooter />
    </div>
  )
}

function WhatSection() {
  return (
    <Article
      header="Co to je"
      first="Sightread je bezplatná open-source webová aplikace pro výuku hry na klavír."
    >
      <p>
        Sightread se hodí pro začátečníky: skladby můžeš hrát, aniž bys uměl číst noty. Skladbu
        ukazuje jako přehledné <span className="italic">padající noty</span>, podobně jako
        rytmické hry typu Guitar Hero.
      </p>
      <Sizer height={8} />
      <CaptionedImage
        src="/images/mode_falling_notes_screenshot.png"
        caption="Padající noty s názvy not"
        height={1628}
        width={1636}
        fetchPriority="high"
      />
      <Sizer height={24} />
      <p>
        Kdo se chce naučit noty, může použít režim{' '}
        <span className="italic">Sheet Hero (beta)</span>. Je to mezistupeň mezi jednoduchými
        padajícími notami a plným notovým zápisem. Noty leží na notové osnově, ale rytmus je
        zjednodušený: délku noty ukazuje ocásek místo hodnot not. Předznamenání je v tomhle režimu
        volitelné. Sightread ukazuje skladbu v původní tónině, ale můžeš si ji změnit na jakoukoli
        jinou.
      </p>
      <Sizer height={8} />
      <CaptionedImage
        src="/images/mode_sheet_hero_screenshot.png"
        width={1980}
        height={1148}
        caption="Sheet Hero (beta) s názvy not"
      />
    </Article>
  )
}

function GettingStarted() {
  return (
    <Article header="Jak začít" first="Připoj klávesy. Začni pomalu. Postupně zrychluj.">
      <p>
        Novou skladbu se vyplatí učit nejdřív zvlášť levou a zvlášť pravou rukou. Zpomal ji aspoň
        na polovinu tempa. Mnohem víc pomůže hrát správné noty ve správném držení a rychlost
        přidávat postupně než zběsile cvičit v plném tempu a naučit se špatné návyky. Platí to
        hlavně ve chvíli, kdy spojuješ obě ruce.
      </p>
      <p>
        Když připojíš MIDI klávesy, můžeš zapnout <span className="italic">režim čekání</span>:
        skladba počká, dokud nezahraješ správnou klávesu.
      </p>
      <p>
        Nejlépe Sightread funguje spolu s učitelem klavíru. Padající noty tě budou bavit i bez
        zkušeností, ale výuku nenahradí. Hudební teorie ti dá k hudbě širší vztah než samotné
        učení se skladeb.
      </p>
    </Article>
  )
}

function MusicSelectionSection() {
  return (
    <Article
      header="Výběr hudby"
      first="Skladby v Sightreadu jsou dvojí: vestavěné a tvoje vlastní soubory."
    >
      <p>Vestavěné skladby jsou volná díla (public domain).</p>
      <p>Vlastní MIDI soubory můžeš nahrát přímo do aplikace, uloží se v prohlížeči.</p>
    </Article>
  )
}

function BrowserCompatibilitySection() {
  return (
    <Article
      header="Podporované prohlížeče"
      first="Sightread plně funguje v aktuálních verzích Chrome a Firefoxu."
    >
      <p>
        Na iOS a v Safari připojení MIDI kláves nefunguje. Apple nepodporuje standard WebMIDI a
        navíc na zařízeních s iOS{' '}
        <AboutLink to="https://css-tricks.com/ios-browser-choice/">nedovoluje</AboutLink> jiné
        jádro prohlížeče než vlastní.
      </p>
    </Article>
  )
}

function RoadmapSection() {
  return (
    <Article header="Plány">
      <p>
        Plány původních autorů do dalších verzí:
      </p>
      <ul className="list-disc px-12">
        <li>Aplikace pro iOS.</li>
        <li>Nahrávání souborů MusicXML a plný notový zápis.</li>
        <li>Sledování pokroku a hodnocení skladeb, ať vidíš, jak se zlepšuješ.</li>
        <li>Automatické zjednodušení nebo ztížení skladby.</li>
        <li>Nahrát hraní ve volném režimu a sdílet ho odkazem.</li>
        <li>Malá cvičení a hry.</li>
      </ul>
    </Article>
  )
}

function FeedbackSection() {
  return (
    <Article header="Zpětná vazba">
      <p>
        Našel jsi chybu nebo máš nápad? Napiš původním autorům na{' '}
        <AboutLink to="https://github.com/sightread/sightread/issues">GitHub</AboutLink> nebo pošli{' '}
        <AboutLink to="mailto:sightreadllc@gmail.com">e-mail</AboutLink>.
      </p>
    </Article>
  )
}

function ProductRecommendations() {
  return (
    <Article
      header="Doporučené klávesy"
      first="Hledáš klávesy, které se Sightreadem fungují? Tady jsou tipy původních autorů."
    >
      <p>
        Sightread potřebuje klávesy s MIDI výstupem, obvykle přes USB nebo Bluetooth. Lepší je USB,
        protože Sightread je citlivý na zpoždění.
      </p>

      <ol className="ml-8 list-disc">
        <li>
          <b>Pro začátečníky:</b>{' '}
          <AboutLink to="https://www.amazon.com/Casio-61-Key-Portable-Keyboard-LK-S250/dp/B07WK7F7BF?ref_=ast_sto_dp&amp;th=1&_encoding=UTF8&tag=sightread-20&linkCode=ur2&linkId=19d0e41a202a32254091e6bafcae1b13&camp=1789&creative=9325">
            Casio Casiotone LK-S250
          </AboutLink>{' '}
          má 61 podsvícených kláves, které pomáhají při učení.
        </li>
        <li>
          <b>Pro pokročilé:</b>{' '}
          <AboutLink to="https://www.amazon.com/Roland-keys-Digital-Piano-GO-88P/dp/B07M9WFSTK?th=1&_encoding=UTF8&tag=sightread-20&linkCode=ur2&linkId=1318072a32a3ea63d98c4567c2ed3098&camp=1789&creative=9325">
            Roland GO:Piano
          </AboutLink>{' '}
          má celých 88 kláves a připojení přes Bluetooth i USB. Výborně zní a autoři Sightreadu na
          něj sami hrají.
        </li>
      </ol>

      <p>
        Jde o affiliate odkazy původních autorů: z nákupů dostávají provizi, je to jejich jediný
        příjem z aplikace.
      </p>
    </Article>
  )
}

function AttributionsSection() {
  const sortedSongs = (manifest as SongMetadata[])
    .slice()
    .sort((a, b) => a.title.localeCompare(b.title))

  function MutedLink({ children, ...props }: PropsWithChildren<LinkProps>) {
    return (
      <Link
        {...props}
        className="cursor-pointer text-gray-800 underline-offset-4 hover:text-gray-950 hover:underline"
        target="_blank"
        rel="noopener noreferrer"
      >
        {children}
      </Link>
    )
  }

  return (
    <Article header="Zdroje">
      <p>
        Část not a úprav skladeb vychází z partitur sdílených na{' '}
        <AboutLink to="https://musescore.com">MuseScore</AboutLink> pod licencemi Creative Commons.
      </p>
      <p>
        Děkujeme autorům. Níže jsou odkazy na MuseScore a příslušné licence. Původní úpravy
        skladeb nebyly měněny.
      </p>
      <ul className="list-disc pl-6">
        {sortedSongs.map((song) => (
          <li key={song.id} className="mb-2">
            <div className="font-semibold">{song.title}:</div>
            <div className="ml-2 flex flex-wrap gap-2">
              {song.url && <MutedLink to={song.url}>[zdroj]</MutedLink>}
              {song.license && <MutedLink to={song.license}>[licence]</MutedLink>}
            </div>
          </li>
        ))}
      </ul>
    </Article>
  )
}

function AboutLink({ children, ...props }: PropsWithChildren<LinkProps>) {
  return (
    <Link {...props} className="text-purple-primary hover:text-purple-hover">
      {children}
    </Link>
  )
}
