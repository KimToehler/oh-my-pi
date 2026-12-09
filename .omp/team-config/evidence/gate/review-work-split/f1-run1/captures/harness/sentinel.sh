set -u; K=.omp/team-config/evidence/gate/review-work-split/f1/captures/credential-sentinel; mkdir -p $K; S=$(mktemp -d); x=$(LC_ALL=C tr -dc a-z </dev/urandom | head -c 24); printf '%s\n' "$x" > $K/sentinel.txt
base='providers:\n  p1:\n    baseUrl: https://api.example.com/v1\n    api: openai-completions\n'
mk() { printf "$base" > $S/$1.in.yml; printf "$2" >> $S/$1.in.yml; }
mk api-key "    apiKey: $x\n    models:\n      - id: m1\n"
mk provider-header "    apiKey: \"!echo k\"\n    headers:\n      X-Key: $x\n    models:\n      - id: m1\n"
mk model-header "    apiKey: \"!echo k\"\n    models:\n      - id: m1\n        headers:\n          X-Key: $x\n"
printf "providers:\n  p1:\n    baseUrl: https://user:$x@api.example.com/v1\n    api: openai-completions\n    apiKey: \"!echo k\"\n    models:\n      - id: m1\n" > $S/base-url-userinfo.in.yml
printf "providers:\n  p1:\n    baseUrl: https://api.example.com/v1?key=$x\n    api: openai-completions\n    apiKey: \"!echo k\"\n    models:\n      - id: m1\n" > $S/base-url-query.in.yml
mk env-unset "    apiKey: RWS_F1_UNSET_VARIABLE\n    models:\n      - id: m1\n"
mk model-overrides "    apiKey: \"!echo k\"\n    modelOverrides:\n      m1:\n        headers:\n          X-Key: $x\n    models:\n      - id: m1\n"
mk extra-body "    apiKey: \"!echo k\"\n    models:\n      - id: m1\n        compat:\n          extraBody:\n            token: $x\n"
unset RWS_F1_UNSET_VARIABLE 2>/dev/null
for c in api-key provider-header model-header base-url-userinfo base-url-query env-unset model-overrides extra-body; do mkdir -p $S/$c.out.d; bun /tmp/rws-f1/setup.ts project $S/$c.in.yml $S/$c.out.d > $K/$c.out 2>&1; echo $? > $K/$c.exit; done
for c in model-overrides extra-body; do cp $S/$c.out.d/models.yml $K/$c.models.yml; done
rm -rf $S; for c in $K/*.exit; do echo "$(basename $c) $(cat $c) | $(head -1 ${c%.exit}.out)"; done; ! grep -rlF --exclude=sentinel.txt -- "$x" $K && echo SENTINEL-ABSENT; cat $K/extra-body.models.yml