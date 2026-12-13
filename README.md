# Talha Iqbal Syed | Portfolio
The repository root is the static GitHub Pages build. The editable React and Vite project lives in `portfolio-src/`.

From the repository root, use Node.js 26.15.0 LTS (`.nvmrc`). With nvm installed:

```sh
nvm install
nvm use
npm ci --prefix portfolio-src
node --test portfolio-src/doodle-physics.test.js
npm run build --prefix portfolio-src
cp -R portfolio-src/dist/. .
```

Commit the source and generated root `index.html` and `assets/` together, then push to `master`. GitHub Pages serves the repository root. Keep `.nojekyll` in place.
