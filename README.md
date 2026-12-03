# altranix

## Studio admin demo

Visit `/admin` for the Altraware-branded dashboard and quotation builder. The
project uses Next.js, TypeScript and Tailwind CSS v4. Components live in
`src/components`, reusable UI components in `src/components/ui`, and global
styles in `src/app/globals.css` (with additional tokens in `src/styles`). The
`@/` alias maps to `src/`.

The admin is a customized, Corbel-inspired implementation, not the original
Corbel component. It uses `motion` and `lucide-react`. It is a front-end demo:
project records are examples, drafts are held only in component state, and there
is no authentication or backend. Do not use it for sensitive client data until
access control and storage are implemented. In Documents, edit the quotation
and select **Print / Save PDF**, then choose your browser's PDF destination.
Review and agree the sample terms before sending.

The repository already has the usual shadcn-style `src/components/ui` folder,
but does not have a shadcn CLI configuration. If you need to add shadcn
components, run `npx shadcn@latest init` and select the existing TypeScript,
Tailwind CSS and `@/components/ui` paths. Keeping reusable UI components there
makes CLI-generated imports predictable and separates them from app-specific
components. No additional Tailwind or TypeScript setup is required.
