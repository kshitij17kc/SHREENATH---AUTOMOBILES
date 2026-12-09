import React from 'react'

/** Login screen logo for the Payload admin. */
export const Logo: React.FC = () => (
  <div className="sa-admin-logo">
    {/* eslint-disable-next-line @next/next/no-img-element */}
    <img src="/brand/logo-mark.svg" alt="Shreenath Automobiles logo" width={64} height={64} />
    <div>
      <span className="sa-admin-logo__name">Shreenath Automobiles</span>
      <span className="sa-admin-logo__sub">Workshop admin</span>
    </div>
  </div>
)
