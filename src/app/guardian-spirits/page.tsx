"use client";

import React, { useMemo, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Eye, Loader2, Music2, Sparkles } from "lucide-react";
import { guardianSpirits } from "@/data/guardian-spirits";
import RttcChat from "@/components/guardian-spirits/RttcChat";
import { cn } from "@/lib/utils";

export default function GuardianSpiritsPage() {
  // Default affinity: Kaelen, the Golden Sun Sovereign (as in the source build).
  const [selectedId, setSelectedId] = useState(guardianSpirits[4].id);
  const [prompt, setPrompt] = useState(
    "What does the reflection reveal when the matrix dissolves?"
  );
  const [prophecy, setProphecy] = useState<string | null>(null);
  const [isGazing, setIsGazing] = useState(false);

  const selected = useMemo(
    () => guardianSpirits.find((guardian) => guardian.id === selectedId) ?? guardianSpirits[0],
    [selectedId]
  );

  const selectGuardian = (id: string) => {
    setSelectedId(id);
    setProphecy(null);
  };

  const gaze = () => {
    setIsGazing(true);
    setProphecy(null);
    window.setTimeout(() => {
      setProphecy(selected.prophecy);
      setIsGazing(false);
    }, 900);
  };

  return (
    <div className="container mx-auto space-y-6 py-8">
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.25em] text-primary">
            <Sparkles className="h-4 w-4" /> Mirror Gazing Realm
          </div>
          <h1 className="mt-2 text-3xl font-bold tracking-tight">
            The 7 Cosmic Guardians
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
            Spirit manifestations of the OMEGA-9 sovereign circle. Choose an affinity,
            gaze into the sacred mirror, and open a real-time voice channel.
          </p>
        </div>
        <Eye className="hidden h-10 w-10 shrink-0 text-accent sm:block" />
      </div>

      {/* Lore banner */}
      <Card className="border-accent/40 bg-card/60">
        <CardContent className="flex items-start gap-3 p-4">
          <Music2 className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-accent">
              Mirror Gazing · King Fisk Lore
            </p>
            <p className="mt-1 text-sm italic text-muted-foreground">
              “Look up in the mirror, tell me what you see… Spirits manifesting when I’m
              patient, low key. Facial expression shifted, that’s the part that’s on me…
              Mirror, mirror gazing. Shit is amazing to me.”
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Guardian selector */}
      <section>
        <h2 className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Select Guardian Spirit Affinity
        </h2>
        <div className="flex gap-3 overflow-x-auto pb-2">
          {guardianSpirits.map((guardian) => {
            const active = guardian.id === selected.id;
            return (
              <button
                key={guardian.id}
                type="button"
                onClick={() => selectGuardian(guardian.id)}
                aria-pressed={active}
                className={cn(
                  "min-w-[150px] flex-1 rounded-xl border p-3 text-left transition-all",
                  active ? "bg-card shadow-lg" : "bg-card/40 hover:bg-card/70"
                )}
                style={{
                  borderColor: active ? guardian.color : "hsl(var(--border))",
                  boxShadow: active ? `0 0 22px ${guardian.color}33` : undefined,
                }}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className="h-3 w-3 shrink-0 rounded-full"
                    style={{ backgroundColor: guardian.color }}
                  />
                  <span className="text-sm font-semibold">{guardian.name}</span>
                </div>
                <p className="mt-2 text-[11px] leading-tight text-muted-foreground">
                  {guardian.domain}
                </p>
                <span
                  className="mt-2 inline-block rounded bg-background/60 px-1.5 py-0.5 text-[10px] font-medium"
                  style={{ color: guardian.color }}
                >
                  {guardian.familiarName}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Left column — affinity detail + sacred mirror */}
        <div className="space-y-6">
          <Card className="bg-card/70" style={{ borderColor: `${selected.color}66` }}>
            <CardContent className="p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3
                    className="text-sm font-bold uppercase tracking-wide"
                    style={{ color: selected.color }}
                  >
                    {selected.name} · {selected.archetype}
                  </h3>
                  <p className="mt-0.5 text-xs text-foreground/90">{selected.domain}</p>
                </div>
                <Sparkles className="h-5 w-5 shrink-0" style={{ color: selected.color }} />
              </div>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                {selected.description}
              </p>
              <Badge
                variant="outline"
                className="mt-3"
                style={{ borderColor: `${selected.color}88`, color: selected.color }}
              >
                Familiar: {selected.familiarName}
              </Badge>
            </CardContent>
          </Card>

          <Card className="bg-card/70">
            <CardContent className="p-5">
              <h3 className="text-sm font-bold uppercase tracking-wide text-accent">
                Gaze Into the Sacred Mirror
              </h3>
              <p className="mt-1 text-xs text-muted-foreground">
                Enter a thought or query to evoke an authentic prophetic reflection
                through {selected.name}'s frequency.
              </p>
              <div className="mt-4 space-y-3">
                <Input
                  value={prompt}
                  onChange={(event) => setPrompt(event.target.value)}
                  placeholder="Query the mirror"
                  aria-label="Query the mirror"
                />
                <Button
                  onClick={gaze}
                  disabled={isGazing}
                  className="w-full font-semibold"
                  style={{ backgroundColor: selected.color, color: "#090912" }}
                >
                  {isGazing ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                  {isGazing ? "Manifesting Reflection…" : "Reveal Mirror Reflection"}
                </Button>
              </div>
              {prophecy && (
                <div
                  className="mt-4 rounded-xl border p-4"
                  style={{
                    borderColor: selected.color,
                    backgroundColor: `${selected.color}12`,
                  }}
                >
                  <p
                    className="text-[10px] font-bold uppercase tracking-wider"
                    style={{ color: selected.color }}
                  >
                    Sacred Reflection Revealed
                  </p>
                  <p className="mt-2 text-sm leading-relaxed">{prophecy}</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Right column — RTTC voice chat */}
        <div>
          <RttcChat guardian={selected} />
        </div>
      </div>
    </div>
  );
}
