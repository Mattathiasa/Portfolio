import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import { UrlInput } from '@/components/admin/UrlInput';
import { EMPTY_GAME } from '@/data/games';
import type { GameInfo } from '@/types/portfolio';

/** Player-facing details for /games, inside the project form. */
export function GameFields({
  game,
  onChange,
}: {
  game: GameInfo | undefined;
  onChange: (game: GameInfo) => void;
}) {
  const value = game ?? { ...EMPTY_GAME, show: false };
  const set = <K extends keyof GameInfo>(key: K, v: GameInfo[K]) => onChange({ ...value, [key]: v });

  return (
    <div className="space-y-3">
      <label className="flex items-center justify-between gap-3 rounded-lg border border-border/50 bg-secondary/20 px-3 py-2.5">
        <span>
          <span className="block text-sm font-medium">Show on the games page</span>
          <span className="block text-[11px] text-muted-foreground">
            Lists this project at /games with its rules and links
          </span>
        </span>
        <Switch checked={value.show} onCheckedChange={(v) => set('show', v)} />
      </label>

      {value.show && (
        <>
          <div className="space-y-1.5">
            <Label htmlFor="game-about">What the game is about</Label>
            <Textarea
              id="game-about"
              rows={3}
              placeholder="Written for players. Empty = the short description."
              value={value.about}
              onChange={(e) => set('about', e.target.value)}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="game-how">
              How to play <span className="font-normal text-muted-foreground">(one step per line)</span>
            </Label>
            <Textarea
              id="game-how"
              rows={5}
              value={value.howToPlay.join('\n')}
              onChange={(e) => set('howToPlay', e.target.value.split('\n'))}
            />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="game-players">Players</Label>
              <Input
                id="game-players"
                placeholder="2 to 6 players"
                value={value.players}
                onChange={(e) => set('players', e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="game-platform">Plays on</Label>
              <Input
                id="game-platform"
                placeholder="Browser"
                value={value.platform}
                onChange={(e) => set('platform', e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="game-play">Play link</Label>
              <UrlInput
                id="game-play"
                placeholder="Empty = Live Demo URL"
                value={value.playUrl}
                onChange={(v) => set('playUrl', v)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="game-landing">Landing page</Label>
              <UrlInput
                id="game-landing"
                placeholder="https://..."
                value={value.landingUrl}
                onChange={(v) => set('landingUrl', v)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="game-download">Download link</Label>
              <UrlInput
                id="game-download"
                placeholder="https://..."
                value={value.downloadUrl}
                onChange={(v) => set('downloadUrl', v)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="game-download-note">Download or install note</Label>
              <Input
                id="game-download-note"
                placeholder="Android APK, version 1.0.0"
                value={value.downloadNote}
                onChange={(e) => set('downloadNote', e.target.value)}
              />
            </div>
          </div>
          <label className="flex items-center justify-between gap-3 rounded-lg border border-border/50 bg-secondary/20 px-3 py-2.5">
            <span>
              <span className="block text-sm font-medium">Not playable right now</span>
              <span className="block text-[11px] text-muted-foreground">
                Hides the play button while the game is broken or down
              </span>
            </span>
            <Switch checked={value.offline} onCheckedChange={(v) => set('offline', v)} />
          </label>
        </>
      )}
    </div>
  );
}
