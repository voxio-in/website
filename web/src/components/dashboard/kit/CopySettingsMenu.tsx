// A page's ⋯ menu for developers, one level deeper: copy the page's settings as JSON.
// Used by Voice and Behaviour.

import { MenuCopy, MoreMenu } from '../MoreMenu'

export function CopySettingsMenu({ settings }: { settings: unknown }) {
  return (
    <MoreMenu label="More" className="db-iconbtn">
      <MenuCopy text={() => JSON.stringify(settings, null, 2)}>Copy settings as JSON</MenuCopy>
    </MoreMenu>
  )
}
