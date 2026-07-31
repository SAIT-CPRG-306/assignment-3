{
  pkgs,
  lib,
  config,
  inputs,
  ...
}:

{
  languages.javascript = {
    enable = true;
    bun = {
      enable = true;
      install.enable = true;
    };
  };

  # Next.js reads .env itself, so devenv does not need to load it too.
  dotenv.disableHint = true;

  # See full reference at https://devenv.sh/reference/options/
}
