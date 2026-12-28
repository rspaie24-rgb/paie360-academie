export const courses = [
  {
    id: "01",
    slug: "parametres-2027",
    title: "01 — Paramètres 2027",
    level: "Débutant",
    duration: "30 min",
    status: "À valider",
    description: "PASS, PMSS et notions de base. Valeurs 2027 annoncées.",
    content: {
      pourquoi: "Le PASS (Plafond Annuel de la Sécurité Sociale) et le PMSS (Plafond Mensuel) existent pour limiter l’assiette de certaines cotisations sociales, principalement les cotisations d’assurance vieillesse de base. Ils servent aussi de référence pour d’autres calculs (certaines contributions, droits sociaux, etc.).",
      pourquoiChange: "Le montant change chaque année parce qu’il est revalorisé en fonction de l’évolution du salaire moyen par tête (SMPT), conformément à l’article D. 242-17 du code de la sécurité sociale. L’objectif est d’adapter le plafond à l’évolution des salaires. Pour 2027, l’augmentation annoncée est de +1,74 %.",
      roleBulletin: "Le PASS/PMSS n’apparaît généralement pas comme une ligne isolée sur le bulletin. Il influence directement le calcul des cotisations plafonnées (ex. : vieillesse plafonnée). C’est lui qui détermine la partie de la rémunération soumise ou non à certaines cotisations.",
      apparition: "Sur le bulletin, son effet se voit dans les lignes de cotisations (assiette plafonnée vs déplafonnée). Il est aussi utilisé pour les proratisations en cas d’entrée/sortie, temps partiel ou absences.",
      formules: [
        {
          cas: "Entrée ou sortie en cours de mois",
          formule: "PMSS × (nombre de jours calendaires de présence / nombre de jours du mois)",
          note: "Jours calendaires (samedis, dimanches et fériés compris). Source : BOSS Assiette générale § 700 et 750 + CSS art. R. 242-2."
        },
        {
          cas: "Temps partiel",
          formule: "PMSS × (durée contractuelle + heures complémentaires) / durée légale (151,67 h) ou conventionnelle si inférieure",
          note: "Facultatif : l’employeur et le salarié peuvent renoncer à la proratisation et cotiser sur le PMSS plein (BOSS § 760)."
        },
        {
          cas: "Absence non rémunérée",
          formule: "PMSS × (nombre de jours rémunérés / nombre de jours calendaires du mois)",
          note: "Les absences non rémunérées (congé sans solde, absence injustifiée, etc.) réduisent le plafond. Les absences avec maintien de salaire ou IJ soumises à cotisations ne le réduisent généralement pas."
        },
        {
          cas: "Combinaison (ex. temps partiel + entrée/sortie)",
          formule: "Appliquer successivement les coefficients (temps partiel puis prorata calendaire, ou selon le logiciel)",
          note: "Exemple : 80 % + 12 jours de présence sur 31 → PMSS × 0,8 × 12/31."
        }
      ],
      objectifs: [
        "Comprendre pourquoi le PASS et le PMSS existent",
        "Savoir pourquoi et comment ils évoluent chaque année",
        "Identifier leur rôle concret sur le bulletin de paie",
        "Maîtriser les différents modes de calcul selon la situation (contrat, présence, absences, temps partiel)"
      ],
      values: {
        pass: "48 900 €",
        pmss: "4 075 €",
        increase: "+1,74 %",
        source: "Communiqué du 16/10/2026",
        others: "Trimestriel : 12 225 € • Quinzaine : 2 038 € • Hebdomadaire : 940 € • Journalier : 224 € • Horaire : 30 €"
      },
      warning: "Un arrêté fixant le niveau du plafond sera publié avant la fin de l’année 2026. Ne pas appliquer en production avant confirmation et archivage de l’arrêté. Le chapitre BOSS sera mis à jour au 01/01/2027.",
      cas: "Une rémunération de 4 500 € dépasse le PMSS annoncé de 425 €. Avant de conclure sur l’assiette plafonnée, il faut vérifier : la période exacte travaillée, le temps de travail contractuel, les absences éventuelles et s’il y a d’autres contrats.",
      controles: [
        "Date de publication de l’arrêté",
        "Période exacte (entrée/sortie)",
        "Durée du travail (temps plein / partiel)",
        "Nature et durée des absences",
        "Cumul éventuel avec d’autres contrats"
      ],
      erreurs: [
        "Appliquer le PMSS plein sans proratisation",
        "Utiliser un plafond non confirmé par arrêté",
        "Oublier l’impact du temps partiel ou des absences"
      ],
      exercice: "Un salarié entre le 15 du mois, travaille à 80 % et a 2 jours d’absence. Explique comment tu détermines le plafond à appliquer pour les cotisations plafonnées."
    }
  },
  {
    id: "02",
    slug: "cotisations-sociales",
    title: "02 — Cotisations sociales",
    level: "Débutant",
    duration: "45 min",
    status: "À valider",
    description: "Assiettes, taux, cotisations salariales et patronales.",
    content: {
      pourquoi: "Les cotisations sociales financent la protection sociale : assurance maladie, retraite de base, allocations familiales, chômage, etc. Elles sont prélevées sur le salaire (part salariale) et à la charge de l’employeur (part patronale). Elles permettent de mutualiser les risques et d’assurer des prestations.",
      pourquoiChange: "Les taux changent pour plusieurs raisons : lois de financement de la Sécurité sociale (LFSS), décrets, réformes (ex. suppression des taux réduits maladie/famille en 2026), évolution des besoins de financement, ou ajustements liés au SMIC/PASS. Certains taux sont stables, d’autres évoluent annuellement ou en cours d’année.",
      roleBulletin: "Les cotisations apparaissent en lignes distinctes sur le bulletin (salariales déduites du brut pour obtenir le net, patronales non visibles par le salarié mais déclarées). Elles se divisent en plafonnées (limitées au PMSS) et déplafonnées (sur la totalité).",
      apparition: "Bloc cotisations salariales (vieillesse plafonnée 6,90 %, déplafonnée 0,40 %, CSG/CRDS, etc.) et bloc patronales. L’assiette est le brut (ou brut abattu pour CSG/CRDS). Le résultat influence le net à payer et le coût employeur.",
      formules: [
        {
          cas: "Vieillesse plafonnée (2027)",
          formule: "Assiette plafonnée (min(brut, PMSS proratisé)) × 6,90 % (salarié) + 8,55 % (employeur)",
          note: "Taux total 15,45 %. Limité au PMSS (4 075 € annoncé). Source : LégiSocial / Urssaf."
        },
        {
          cas: "Vieillesse déplafonnée",
          formule: "Brut total × 0,40 % (salarié) + 2,11 % (employeur)",
          note: "Sur la totalité de la rémunération."
        },
        {
          cas: "CSG / CRDS",
          formule: "(Brut × 98,25 % dans la limite de 4 PASS) × 9,70 % (dont 6,80 % déductible + 2,40 % non déductible + 0,50 % CRDS)",
          note: "Abattement de 1,75 % sur l’assiette dans la limite de 4 PASS."
        },
        {
          cas: "Maladie / Allocations familiales (employeur)",
          formule: "Brut total × 13 % (maladie) ou 5,25 % (allocations familiales)",
          note: "Taux plein depuis 2026 (fin des taux réduits absorbés par la RGDU)."
        }
      ],
      objectifs: [
        "Comprendre le rôle des cotisations sociales dans le financement de la protection sociale",
        "Distinguer cotisations salariales et patronales, plafonnées et déplafonnées",
        "Savoir pourquoi et comment les taux évoluent",
        "Maîtriser le calcul selon l’assiette et la situation du salarié"
      ],
      values: {
        pass: "48 900 €",
        pmss: "4 075 €",
        increase: "Taux principaux stables ou en évolution selon LFSS",
        source: "LégiSocial / Urssaf (données 2027)",
        others: "Vieillesse plafonnée : 6,90 % sal. / 8,55 % pat. • Déplafonnée : 0,40 % / 2,11 % • CSG/CRDS : 9,70 %"
      },
      warning: "Les taux 2027 sont basés sur les sources disponibles au 28/12/2026. Vérifier la publication officielle de la LFSS 2027 et les barèmes Urssaf avant application. Toujours contrôler le logiciel de paie.",
      cas: "Un salarié à 3 500 € brut (sous PMSS) : vieillesse plafonnée calculée sur 3 500 €. S’il gagne 5 000 €, l’assiette plafonnée est limitée au PMSS proratisé.",
      controles: [
        "Assiette correcte (brut, prorata PMSS, abattement CSG)",
        "Taux en vigueur pour la période",
        "Distinction plafonné / déplafonné",
        "Application de la RGDU le cas échéant",
        "Cohérence avec la DSN"
      ],
      erreurs: [
        "Appliquer un taux réduit maladie/famille après 2025",
        "Oublier le plafond sur les cotisations plafonnées",
        "Mal calculer l’assiette CSG (abattement 1,75 %)",
        "Confondre part salariale et patronale"
      ],
      exercice: "Calcule les cotisations vieillesse plafonnée et déplafonnée pour un salarié à 4 500 € brut en mois complet (PMSS 4 075 €)."
    }
  },
  {
    id: "03",
    slug: "rgdu",
    title: "03 — RGDU",
    level: "Débutant",
    duration: "40 min",
    status: "À valider",
    description: "Réduction générale dégressive unique.",
    content: {
      pourquoi: "La RGDU (Réduction Générale Dégressive Unique) est un allègement de cotisations patronales destiné à réduire le coût du travail pour les bas et moyens salaires. Elle remplace depuis 2026 l’ancienne réduction Fillon et absorbe les anciens taux réduits maladie et allocations familiales.",
      pourquoiChange: "Elle évolue avec les réformes (LFSS, décrets) pour adapter le niveau d’allègement, le seuil de sortie (passé à 3 SMIC), le SMIC de référence (gelé en 2026), et les paramètres Tmin/Tdelta. Des ajustements sont prévus pour 2027 (notamment pour certaines branches).",
      roleBulletin: "La RGDU n’apparaît pas comme une ligne de cotisation positive, mais comme une réduction (allègement) des cotisations patronales. Elle diminue le coût employeur et est déclarée en DSN.",
      apparition: "Elle se traduit par un montant d’allègement calculé sur l’année (ou le mois avec régularisation), visible dans les états de charges ou la DSN, et non directement sur le bulletin du salarié.",
      formules: [
        {
          cas: "Coefficient de réduction",
          formule: "C = Tmin + (Tdelta × [½ × (3 × SMIC annuel de référence / RAB − 1)] ^1,75)",
          note: "Arrondi à 4 décimales. Tmin = 0,0200. Tdelta = 0,3781 (<50 sal.) ou 0,3821 (≥50). Max au SMIC : ~0,3981 / 0,4021. Nul à partir de 3 SMIC."
        },
        {
          cas: "Montant de la réduction",
          formule: "Réduction = Rémunération annuelle brute soumise à cotisations × Coefficient",
          note: "Calculé sur l’année, avec régularisation. SMIC de référence gelé en 2026 (12,02 €/h au 1er janvier)."
        }
      ],
      objectifs: [
        "Comprendre le rôle de la RGDU comme allègement du coût du travail",
        "Connaître le principe dégressif jusqu’à 3 SMIC",
        "Savoir calculer ou vérifier le coefficient",
        "Identifier les situations de proratisation et les contrôles"
      ],
      values: {
        pass: "48 900 €",
        pmss: "4 075 €",
        increase: "Seuil de sortie à 3 SMIC",
        source: "BOSS / économie.gouv.fr / décrets 2026",
        others: "Tmin 0,0200 • Tdelta 0,3781 ou 0,3821 • Exposant 1,75"
      },
      warning: "Paramètres 2026 gelés sur le SMIC du 1er janvier. Pour 2027, vérifier les décrets et arrêtés (notamment branches sous SMIC). Toujours contrôler le calcul du logiciel.",
      cas: "Un salarié à 2 000 € brut mensuel (sous 3 SMIC) bénéficie d’un coefficient dégressif. Au SMIC, coefficient maximal. À 3 SMIC ou plus, coefficient = 0.",
      controles: [
        "SMIC de référence correct (gelé ou actualisé selon année)",
        "RAB annuelle exacte (avec prorata absences/entrée/sortie)",
        "Effectif pour choisir Tdelta",
        "Régularisation annuelle",
        "Déclaration DSN"
      ],
      erreurs: [
        "Utiliser le SMIC courant au lieu du SMIC de référence",
        "Oublier la régularisation annuelle",
        "Appliquer au-delà de 3 SMIC",
        "Mal proratiser en cas d’absence ou de temps partiel"
      ],
      exercice: "Explique pourquoi le coefficient est maximal au SMIC et devient nul à 3 SMIC, et cite la formule simplifiée."
    }
  },
  {
    id: "04",
    slug: "brut-au-net",
    title: "04 — Du brut au net",
    level: "Débutant",
    duration: "35 min",
    status: "À valider",
    description: "Brut, net à payer, net imposable, montant net social.",
    content: {
      pourquoi: "Passer du salaire brut au net permet de déterminer ce que le salarié reçoit réellement (net à payer), ce qui est soumis à l’impôt (net imposable) et ce qui sert de base à certaines prestations sociales (montant net social). Ces notions existent pour clarifier les prélèvements et les droits.",
      pourquoiChange: "Les définitions et modes de calcul évoluent avec les réformes (ex. montant net social qui intègre les contributions patronales de santé/prévoyance à partir de 2027 – décret n° 2026-1129). Les taux de cotisations et le PMSS changent aussi chaque année.",
      roleBulletin: "Le bulletin affiche clairement : salaire brut, total des cotisations salariales, montant net social, net imposable, net à payer avant impôt, et net à payer après prélèvement à la source.",
      apparition: "Bloc en bas du bulletin (ou zones dédiées dans le modèle rénové obligatoire en 2027). Le net social est particulièrement important pour le RSA et la prime d’activité.",
      formules: [
        {
          cas: "Net à payer avant impôt",
          formule: "Brut − cotisations salariales obligatoires (vieillesse, retraite complémentaire, CSG/CRDS, etc.) − cotisations salariales facultatives (mutuelle, prévoyance…)",
          note: "C’est le montant versé au salarié avant prélèvement à la source."
        },
        {
          cas: "Montant net social (à partir de 2027)",
          formule: "Brut − cotisations et contributions sociales salariales obligatoires + contributions patronales de complémentaire santé, prévoyance et retraite supplémentaire",
          note: "Changement majeur au 01/01/2027 (décret n° 2026-1129). Sert de base au RSA et à la prime d’activité. Ne modifie pas le net versé."
        },
        {
          cas: "Net imposable",
          formule: "Net à payer avant impôt + CSG non déductible + CRDS",
          note: "Base du prélèvement à la source et de la déclaration de revenus."
        }
      ],
      objectifs: [
        "Distinguer clairement brut, net à payer, net imposable et montant net social",
        "Comprendre l’impact du changement 2027 sur le net social",
        "Savoir lire ces montants sur le bulletin",
        "Calculer ou vérifier les principaux nets selon la situation"
      ],
      values: {
        pass: "48 900 €",
        pmss: "4 075 €",
        increase: "Net social inclut parts patronales santé/prévoyance dès 2027",
        source: "Décret n° 2026-1129 du 02/12/2026 + sources BOSS",
        others: "Taux cotisations salariales approximatif ~20-23 % selon situation"
      },
      warning: "À partir des rémunérations versées en janvier 2027, le montant net social augmente (inclusion des contributions patronales) sans changer le net versé. Informer les salariés concernés (impact possible sur RSA/prime d’activité).",
      cas: "Un salarié à 2 500 € brut. Après cotisations salariales, net à payer avant impôt ≈ 1 980 €. En 2027, le net social sera légèrement supérieur à ce net si l’employeur verse une mutuelle/prévoyance.",
      controles: [
        "Cohérence entre brut, cotisations et nets",
        "Application correcte de la nouvelle règle net social 2027",
        "Distinction net imposable / net à payer",
        "Prélèvement à la source bien calculé"
      ],
      erreurs: [
        "Confondre net social et net à payer",
        "Oublier d’intégrer les contributions patronales dans le net social à partir de 2027",
        "Mal calculer le net imposable (CSG non déductible + CRDS)"
      ],
      exercice: "Explique la différence entre net à payer et montant net social à partir de 2027, et pourquoi le net social peut être plus élevé que le net versé."
    }
  },
  {
    id: "05",
    slug: "temps-de-travail",
    title: "05 — Temps de travail",
    level: "Débutant",
    duration: "30 min",
    status: "À valider",
    description: "Heures supplémentaires, complémentaires et temps partiel.",
    content: {
      pourquoi: "Les heures supplémentaires (temps plein) et complémentaires (temps partiel) existent pour rémunérer le travail effectué au-delà de la durée contractuelle ou légale. Elles permettent d’adapter la charge de travail tout en protégeant le salarié (majoration) et en limitant les abus.",
      pourquoiChange: "Les taux de majoration, plafonds d’heures, exonérations fiscales et sociales évoluent via le Code du travail, les accords de branche/entreprise, et les lois de finances (ex. plafond d’exonération d’impôt des heures supplémentaires/complémentaires).",
      roleBulletin: "Elles apparaissent en lignes distinctes sur le bulletin (heures normales, heures majorées 10 %, 25 %, 50 %, etc.), avec l’impact sur le brut, les cotisations et le net.",
      apparition: "Bloc heures / rémunération, souvent avec mention des majorations. Elles influencent le brut total, le net et peuvent ouvrir droit à des exonérations.",
      formules: [
        {
          cas: "Heures supplémentaires (temps plein)",
          formule: "Heures au-delà de 35 h/semaine (ou durée conventionnelle) × taux horaire × majoration (généralement +25 % de 36 à 43 h, +50 % au-delà)",
          note: "Taux légaux par défaut. Peuvent être modifiés par accord. Contrepartie en repos possible."
        },
        {
          cas: "Heures complémentaires (temps partiel)",
          formule: "Heures au-delà du contrat × taux horaire × majoration (10 % jusqu’au 1/10e de la durée contractuelle, puis 25 % jusqu’au 1/3e si accord)",
          note: "Plafond légal : 1/10e sans accord, jusqu’à 1/3 avec accord. Ne pas atteindre la durée légale (requalification)."
        },
        {
          cas: "Salaire à temps partiel",
          formule: "Salaire temps plein × (durée contractuelle / durée légale ou conventionnelle)",
          note: "Ou taux horaire × heures contractuelles. SMIC proratisé."
        }
      ],
      objectifs: [
        "Distinguer heures supplémentaires et complémentaires",
        "Connaître les majorations légales et les plafonds",
        "Savoir calculer la rémunération selon la situation (temps plein / partiel)",
        "Identifier les exonérations et contrôles associés"
      ],
      values: {
        pass: "48 900 €",
        pmss: "4 075 €",
        increase: "Majorations et exonérations selon textes en vigueur",
        source: "Code du travail + accords de branche / BOSS",
        others: "HS : +25 % / +50 % • HC : +10 % / +25 % • Plafond exonération IR : 7 500 € (sous réserve évolutions)"
      },
      warning: "Vérifier les accords de branche/entreprise pour les taux et plafonds exacts. Attention au risque de requalification en temps plein si trop d’heures complémentaires. Contrôler les exonérations sociales et fiscales.",
      cas: "Un temps partiel à 24 h/semaine. 2 heures complémentaires sont majorées à 10 %. Au-delà du dixième, passage à 25 % (dans la limite autorisée).",
      controles: [
        "Durée contractuelle et heures réellement effectuées",
        "Application des bonnes majorations",
        "Respect des plafonds (complémentaires)",
        "Exonérations correctement appliquées",
        "Cohérence avec la DSN"
      ],
      erreurs: [
        "Confondre heures supplémentaires et complémentaires",
        "Appliquer une majoration incorrecte",
        "Dépasser le plafond d’heures complémentaires sans accord",
        "Oublier l’impact sur les cotisations et l’exonération"
      ],
      exercice: "Un salarié à temps partiel (20 h/semaine) effectue 3 heures complémentaires dans le mois. Explique le calcul de la majoration et le plafond applicable."
    }
  },
  {
    id: "06",
    slug: "conges-payes",
    title: "06 — Congés payés",
    level: "Débutant",
    duration: "40 min",
    status: "À valider",
    description: "Acquisition, indemnité (dixième / maintien) et report.",
    content: {
      pourquoi: "Les congés payés existent pour permettre au salarié de se reposer tout en maintenant sa rémunération. C’est un droit fondamental (2,5 jours ouvrables par mois de travail effectif, soit 30 jours par an).",
      pourquoiChange: "Les règles d’acquisition, de prise et d’indemnisation sont stables dans le Code du travail, mais peuvent être améliorées par les conventions collectives ou accords d’entreprise (jours supplémentaires, périodes de référence différentes, etc.).",
      roleBulletin: "L’indemnité de congés payés apparaît comme une ligne de rémunération pendant les périodes de congés. Elle remplace le salaire habituel et est soumise à cotisations.",
      apparition: "Ligne spécifique « Indemnité de congés payés » ou « Congés payés » dans le bloc rémunération, avec impact sur le brut, les cotisations et le net.",
      formules: [
        {
          cas: "Acquisition",
          formule: "2,5 jours ouvrables par mois de travail effectif (ou période assimilée)",
          note: "30 jours ouvrables pour une année complète. Arrondi au supérieur si fraction. Dès le 1er jour."
        },
        {
          cas: "Règle du dixième",
          formule: "Indemnité = (Rémunération brute de la période de référence ÷ 10) × (jours pris / jours acquis)",
          note: "Période de référence classique : 1er juin N-1 au 31 mai N. Inclut salaire de base, primes régulières, HS, etc."
        },
        {
          cas: "Maintien de salaire",
          formule: "Indemnité = Salaire que le salarié aurait perçu s’il avait travaillé pendant les jours de congés",
          note: "Comparaison obligatoire : on verse le montant le plus favorable entre dixième et maintien."
        },
        {
          cas: "Indemnité compensatrice (sortie)",
          formule: "Même calcul que l’indemnité de congés (dixième ou maintien le plus favorable) pour les jours acquis non pris",
          note: "Due quel que soit le motif de rupture."
        }
      ],
      objectifs: [
        "Comprendre le droit aux congés payés et l’acquisition",
        "Maîtriser le calcul de l’indemnité (comparaison dixième / maintien)",
        "Savoir distinguer jours ouvrables et ouvrés",
        "Gérer le report et l’indemnité compensatrice en fin de contrat"
      ],
      values: {
        pass: "48 900 €",
        pmss: "4 075 €",
        increase: "Règles légales stables, améliorations conventionnelles possibles",
        source: "Code du travail L3141 et suivants + Service-Public",
        others: "2,5 jours ouvrables / mois • 30 jours / an • Comparaison dixième vs maintien"
      },
      warning: "Toujours comparer les deux méthodes (dixième et maintien) et retenir la plus favorable. Attention à la période de référence et aux éléments inclus dans la base. Les congés non pris doivent être reportés ou indemnisés selon les règles.",
      cas: "Un salarié a acquis 30 jours et prend 12 jours. On calcule le dixième et le maintien, puis on verse le plus élevé.",
      controles: [
        "Acquisition correcte (2,5 jours / mois effectif)",
        "Comparaison dixième vs maintien",
        "Période de référence respectée",
        "Éléments inclus dans la base de calcul",
        "Indemnité compensatrice en cas de sortie"
      ],
      erreurs: [
        "Ne pas comparer les deux méthodes",
        "Oublier des éléments dans la base du dixième",
        "Confondre jours ouvrables et ouvrés",
        "Ne pas indemniser les congés non pris à la sortie"
      ],
      exercice: "Un salarié a perçu 24 000 € bruts sur la période de référence et a acquis 30 jours. Il prend 12 jours. Explique comment calculer l’indemnité selon les deux méthodes et laquelle retenir."
    }
  },
  {
    id: "07",
    slug: "fin-de-contrat",
    title: "07 — Fin de contrat / Sortie",
    level: "Débutant",
    duration: "45 min",
    status: "À valider",
    description: "ICCP, documents de sortie, FCTU et DSN.",
    content: {
      pourquoi: "La fin de contrat nécessite de solder tous les droits du salarié (congés non pris, salaire du dernier mois, primes, etc.) et de lui remettre les documents officiels. L’ICCP (Indemnité Compensatrice de Congés Payés) existe pour indemniser les congés acquis mais non pris.",
      pourquoiChange: "Les règles de calcul de l’ICCP sont stables (comparaison dixième / maintien). Les obligations documentaires évoluent (ex. attestation France Travail / document d’assurance chômage simplifié à partir de 2027).",
      roleBulletin: "Le bulletin de sortie (solde de tout compte) reprend le dernier salaire, l’ICCP, les éventuelles indemnités de rupture, et les cotisations associées.",
      apparition: "Ligne spécifique « Indemnité compensatrice de congés payés » ou « Solde de tout compte ». Documents séparés : certificat de travail, reçu pour solde de tout compte, attestation employeur / document d’assurance chômage.",
      formules: [
        {
          cas: "ICCP – Règle du dixième",
          formule: "ICCP = (Rémunération brute de la période de référence ÷ 10) × (jours non pris / jours acquis)",
          note: "Même principe que l’indemnité de congés. Période de référence classique : 1er juin au 31 mai."
        },
        {
          cas: "ICCP – Maintien de salaire",
          formule: "ICCP = Salaire que le salarié aurait perçu s’il avait pris les jours restants",
          note: "On compare les deux méthodes et on verse le montant le plus favorable."
        },
        {
          cas: "Documents obligatoires",
          formule: "Certificat de travail + Reçu pour solde de tout compte + Attestation employeur / document d’assurance chômage + Dernier bulletin",
          note: "À remettre à la fin du contrat. Évolution 2027 : France Travail mettra le document d’assurance chômage à disposition directement (à partir de juillet 2027)."
        }
      ],
      objectifs: [
        "Calculer correctement l’ICCP (comparaison des deux méthodes)",
        "Connaître les documents de fin de contrat obligatoires",
        "Comprendre le rôle de la DSN / FCTU en sortie",
        "Éviter les erreurs courantes sur le solde de tout compte"
      ],
      values: {
        pass: "48 900 €",
        pmss: "4 075 €",
        increase: "Règles ICCP stables • Évolutions documentaires 2027",
        source: "Code du travail + Service-Public + décrets 2026",
        others: "ICCP : dixième vs maintien le plus favorable • Documents de sortie obligatoires"
      },
      warning: "Toujours comparer dixième et maintien pour l’ICCP. Attention aux évolutions 2027 sur l’attestation employeur (document d’assurance chômage). Vérifier la cohérence avec la DSN de fin de contrat.",
      cas: "Un salarié sort avec 10 jours de congés non pris. On calcule le dixième et le maintien, puis on verse le plus élevé sur le bulletin de sortie.",
      controles: [
        "Calcul ICCP (deux méthodes comparées)",
        "Documents remis (certificat, solde de tout compte, attestation)",
        "DSN de fin de contrat correcte",
        "Cohérence des sommes versées",
        "Respect des délais de remise"
      ],
      erreurs: [
        "Ne pas comparer les deux méthodes pour l’ICCP",
        "Oublier un document obligatoire",
        "Mal déclarer la fin de contrat en DSN",
        "Confondre ICCP et indemnité de rupture"
      ],
      exercice: "Un salarié a acquis 15 jours de congés et en a pris 5. Explique comment calculer son ICCP et quels documents tu dois lui remettre."
    }
  },
  {
    id: "08",
    slug: "absences-maladie",
    title: "08 — Absences et maladie",
    level: "Expérimenté",
    duration: "50 min",
    status: "À valider",
    description: "Arrêt maladie, IJSS, maintien de salaire et carence.",
    content: {
      pourquoi: "Les absences pour maladie protègent le salarié en lui garantissant un revenu de remplacement (indemnités journalières de la Sécurité sociale + éventuel maintien de salaire employeur). Elles existent pour limiter la perte de revenus en cas d’incapacité temporaire.",
      pourquoiChange: "Les règles évoluent avec les plafonds des IJSS (liés au SMIC), les durées de carence, les conditions d’ancienneté pour le maintien légal, et les améliorations conventionnelles (maintien à 100 %, subrogation, etc.).",
      roleBulletin: "Le bulletin distingue les jours travaillés, les jours d’absence non rémunérés, les IJSS (souvent en subrogation) et le complément employeur (maintien). Cela impacte le brut, les cotisations et le net.",
      apparition: "Lignes d’absence, indemnités journalières, maintien de salaire ou complément. En cas de subrogation, les IJSS sont versées à l’employeur et apparaissent sur le bulletin.",
      formules: [
        {
          cas: "Salaire journalier de base (SJB)",
          formule: "SJB = (Salaire M-1 plafonné + M-2 + M-3) ÷ 91,25",
          note: "Plafonné à 1,4 SMIC par mois. Base du calcul des IJSS."
        },
        {
          cas: "Indemnité journalière (IJSS)",
          formule: "IJSS = SJB × 50 % (maladie ordinaire)",
          note: "Versée à partir du 4e jour (3 jours de carence). Plafonnée. Week-ends compris."
        },
        {
          cas: "Maintien de salaire légal",
          formule: "Complément employeur jusqu’à 90 % du brut (puis 2/3) après 1 an d’ancienneté, à partir du 8e jour",
          note: "Durée selon ancienneté. Souvent amélioré par la convention collective."
        }
      ],
      objectifs: [
        "Comprendre le mécanisme IJSS + maintien de salaire",
        "Calculer le SJB et l’IJSS",
        "Connaître les carences et conditions d’ancienneté",
        "Traiter correctement l’absence sur le bulletin et en DSN"
      ],
      values: {
        pass: "48 900 €",
        pmss: "4 075 €",
        increase: "Plafonds IJSS liés au SMIC",
        source: "Code de la Sécurité sociale + Code du travail L1226-1",
        others: "Carence SS : 3 jours • Maintien légal à partir du 8e jour"
      },
      warning: "Vérifier les conditions d’ouverture des droits aux IJSS et l’ancienneté pour le maintien. Attention aux conventions collectives qui améliorent souvent le maintien. Contrôler la subrogation et la DSN.",
      cas: "Un salarié avec 1 an d’ancienneté est en arrêt 15 jours. Jours 1-3 : carence. Jours 4-7 : IJSS seulement. À partir du 8e : IJSS + complément employeur jusqu’à 90 %.",
      controles: [
        "Calcul du SJB et de l’IJSS",
        "Application correcte des carences",
        "Maintien selon ancienneté et convention",
        "Subrogation éventuelle",
        "Déclaration DSN (arrêt / reprise)"
      ],
      erreurs: [
        "Oublier la carence de 3 jours",
        "Mal calculer le SJB (plafond 1,4 SMIC)",
        "Appliquer le maintien sans condition d’ancienneté",
        "Ne pas déclarer l’arrêt en DSN"
      ],
      exercice: "Un salarié gagne 2 500 € brut/mois. Calcule son SJB approximatif et explique ce qu’il perçoit les 10 premiers jours d’un arrêt maladie ordinaire (avec 1 an d’ancienneté)."
    }
  },
  {
    id: "09",
    slug: "dsn-declarations",
    title: "09 — DSN et déclarations",
    level: "Expérimenté",
    duration: "55 min",
    status: "À valider",
    description: "Déclaration Sociale Nominative, blocs principaux et contrôles.",
    content: {
      pourquoi: "La DSN (Déclaration Sociale Nominative) est le fichier unique qui regroupe toutes les données issues de la paie pour les transmettre aux organismes sociaux (Urssaf, France Travail, caisses de retraite, etc.). Elle existe pour simplifier et sécuriser les déclarations.",
      pourquoiChange: "La norme DSN évolue chaque année (cahier technique CT2027 à partir de janvier 2027). Certaines rubriques disparaissent ou sont modifiées (ex. codes APE liés à la nouvelle nomenclature NAF 2025).",
      roleBulletin: "La DSN n’apparaît pas directement sur le bulletin, mais elle est générée à partir des données de paie. Toute erreur sur le bulletin se répercute en DSN.",
      apparition: "Fichier transmis mensuellement (et événementiellement pour les arrêts, sorties, etc.). Comptes rendus métiers (CRM) en retour pour signaler les anomalies.",
      formules: [
        {
          cas: "DSN mensuelle",
          formule: "Transmission des données de paie du mois (rémunérations, cotisations, absences, etc.)",
          note: "Échéances selon effectif. Base de toutes les déclarations sociales."
        },
        {
          cas: "DSN événementielle",
          formule: "Déclaration spécifique pour les événements (arrêt de travail, reprise, fin de contrat, etc.)",
          note: "Doit être cohérente avec la DSN mensuelle."
        },
        {
          cas: "Contrôles",
          formule: "Vérifier les CRM, la cohérence des blocs (S21.G00.xx) et les totaux",
          note: "Le cahier technique CT2027 s’applique aux périodes à partir du 01/01/2027."
        }
      ],
      objectifs: [
        "Comprendre le rôle et la structure de la DSN",
        "Connaître les principaux blocs et la logique déclarative",
        "Savoir contrôler une DSN et analyser les CRM",
        "Anticiper les évolutions de norme (CT2027)"
      ],
      values: {
        pass: "48 900 €",
        pmss: "4 075 €",
        increase: "Norme CT2027 applicable dès janvier 2027",
        source: "Cahier technique DSN + Net-Entreprises",
        others: "DSN mensuelle + événementielle • CRM de retour"
      },
      warning: "La norme CT2027 s’applique aux périodes d’activité à partir du 1er janvier 2027. Vérifier les suppressions de rubriques (APEN/APET) et la cohérence des données transmises.",
      cas: "Une DSN mensuelle de janvier 2027 doit respecter le cahier technique CT2027. Les codes APE ne sont plus déclarés de la même manière.",
      controles: [
        "Cohérence entre bulletin et DSN",
        "Respect de la norme en vigueur (CT2027)",
        "Analyse des CRM",
        "Déclarations événementielles (arrêts, sorties)",
        "Totaux et assiettes"
      ],
      erreurs: [
        "Utiliser une ancienne norme",
        "Ne pas déclarer un événement (arrêt, sortie)",
        "Ignorer les CRM",
        "Incohérence entre données de paie et DSN"
      ],
      exercice: "Explique la différence entre DSN mensuelle et DSN événementielle, et cite une évolution importante de la norme CT2027."
    }
  },
  {
    id: "10",
    slug: "rupture-conventionnelle",
    title: "10 — Rupture conventionnelle et indemnités",
    level: "Expérimenté",
    duration: "50 min",
    status: "À valider",
    description: "Indemnité spécifique, calcul légal, exonérations et fiscalité.",
    content: {
      pourquoi: "La rupture conventionnelle permet à l’employeur et au salarié de convenir ensemble de la fin du contrat de travail. L’indemnité spécifique de rupture conventionnelle existe pour compenser la perte d’emploi et ne peut pas être inférieure à l’indemnité légale de licenciement.",
      pourquoiChange: "Le mode de calcul est stable (basé sur l’indemnité légale de licenciement). Les règles d’exonération fiscale et sociale évoluent (plafonds liés au PASS, projets de réforme 2027). Les conventions collectives peuvent prévoir des montants plus favorables.",
      roleBulletin: "L’indemnité apparaît sur le bulletin de sortie (solde de tout compte). Elle est distincte du salaire et de l’ICCP. Une partie peut être exonérée de cotisations et d’impôt.",
      apparition: "Ligne spécifique « Indemnité de rupture conventionnelle » ou « Indemnité spécifique ». Documents : convention de rupture homologuée, certificat de travail, solde de tout compte, attestation employeur.",
      formules: [
        {
          cas: "Indemnité légale (minimum)",
          formule: "1/4 de mois de salaire par année d’ancienneté jusqu’à 10 ans + 1/3 de mois par année au-delà",
          note: "Salaire de référence = le plus favorable entre moyenne des 12 derniers mois ou des 3 derniers mois. Années incomplètes au prorata des mois complets."
        },
        {
          cas: "Exonération cotisations",
          formule: "Exonérée jusqu’à 2 PASS (ou montant légal/conventionnel selon les cas)",
          note: "Au-delà, soumise aux cotisations. Plafond 2026 : ~96 120 €. À vérifier pour 2027."
        },
        {
          cas: "CSG / CRDS",
          formule: "CSG 9,20 % + CRDS 0,50 % sur la part qui dépasse le montant légal ou conventionnel",
          note: "Sans abattement de 1,75 %. Règles fiscales spécifiques."
        }
      ],
      objectifs: [
        "Calculer l’indemnité spécifique de rupture conventionnelle",
        "Connaître le salaire de référence et le minimum légal",
        "Comprendre les règles d’exonération sociale et fiscale",
        "Traiter correctement l’indemnité sur le bulletin et en DSN"
      ],
      values: {
        pass: "48 900 €",
        pmss: "4 075 €",
        increase: "Minimum = indemnité légale de licenciement",
        source: "Code du travail L1237-13 + R1234-4",
        others: "1/4 jusqu’à 10 ans • 1/3 au-delà • Exonération jusqu’à 2 PASS"
      },
      warning: "L’indemnité ne peut pas être inférieure au minimum légal. Vérifier les règles d’exonération (2 PASS) et les éventuelles évolutions 2027. Attention aux conditions d’homologation de la convention.",
      cas: "Un salarié avec 6 ans d’ancienneté et un salaire de référence de 3 000 € : indemnité minimum = 3 000 × 1/4 × 6 = 4 500 €. Si l’indemnité négociée est supérieure, seule la part au-delà du légal est soumise à CSG/CRDS.",
      controles: [
        "Calcul du salaire de référence (12 ou 3 mois)",
        "Application correcte des taux 1/4 et 1/3",
        "Respect du minimum légal",
        "Exonérations cotisations et fiscales",
        "Documents et DSN de sortie"
      ],
      erreurs: [
        "Verser une indemnité inférieure au minimum légal",
        "Mal calculer le salaire de référence",
        "Oublier les règles d’exonération",
        "Ne pas déclarer correctement en DSN"
      ],
      exercice: "Un salarié a 12 ans d’ancienneté et un salaire de référence de 2 800 €. Calcule l’indemnité légale minimum et explique ce qui se passe si l’indemnité négociée est de 15 000 €."
    }
  },
  {
    id: "11",
    slug: "forfait-jours",
    title: "11 — Forfait jours / cadres",
    level: "Expérimenté",
    duration: "45 min",
    status: "À valider",
    description: "Convention de forfait en jours, 218 jours, RTT et rémunération.",
    content: {
      pourquoi: "Le forfait jours permet aux cadres autonomes de ne pas être soumis à la durée légale de travail en heures, mais à un nombre de jours travaillés par an (généralement 218 jours). Il existe pour adapter l’organisation du temps de travail aux missions des cadres tout en garantissant des jours de repos.",
      pourquoiChange: "Le nombre maximum de jours (218) et les conditions d’éligibilité sont fixés par le Code du travail et les accords de branche/entreprise. Les minima conventionnels, les modalités de décompte et les règles de proratisation évoluent selon les conventions.",
      roleBulletin: "Le bulletin affiche généralement une rémunération forfaitaire mensuelle (ou annualisée), sans décompte d’heures. Les jours de repos (RTT) peuvent apparaître en absences ou en compteurs.",
      apparition: "Ligne de rémunération forfaitaire. Mention éventuelle du forfait jours. Pas d’heures supplémentaires au sens classique (sauf dépassement du forfait).",
      formules: [
        {
          cas: "Forfait annuel",
          formule: "Maximum légal : 218 jours travaillés par an (journée de solidarité incluse)",
          note: "Peut être inférieur selon l’accord. RTT = jours ouvrés théoriques − CP − forfait."
        },
        {
          cas: "Proratisation (entrée/sortie)",
          formule: "Forfait proratisé = 218 × (jours calendaires de présence / jours de l’année)",
          note: "Ou selon les modalités de l’accord (jours ouvrés, etc.). Arrondi au demi-jour supérieur souvent."
        },
        {
          cas: "Rémunération",
          formule: "Salaire forfaitaire ≥ minimum conventionnel (et SMIC applicable)",
          note: "Pas de majoration d’heures supplémentaires. Contrôle du respect des minima de classification."
        }
      ],
      objectifs: [
        "Comprendre le principe du forfait jours et ses conditions",
        "Connaître le plafond de 218 jours et le calcul des RTT",
        "Savoir proratiser en cas d’entrée/sortie",
        "Vérifier la rémunération et les obligations de suivi"
      ],
      values: {
        pass: "48 900 €",
        pmss: "4 075 €",
        increase: "Maximum 218 jours / an",
        source: "Code du travail + accords de branche / entreprise",
        others: "RTT variables selon calendrier • Suivi des jours obligatoire"
      },
      warning: "Le forfait jours nécessite un accord collectif et une convention individuelle. L’employeur doit assurer le suivi des jours travaillés et des repos. Attention aux conventions de branche qui peuvent fixer des conditions spécifiques (ex. Syntec).",
      cas: "Un cadre au forfait 218 jours. Sur une année avec 9 jours fériés ouvrés et 25 CP, il a environ 8 à 12 RTT. En cas d’entrée en avril, le forfait est proratisé.",
      controles: [
        "Existence d’un accord collectif et d’une convention individuelle",
        "Respect du maximum de 218 jours",
        "Suivi des jours travaillés et des repos",
        "Rémunération ≥ minimum conventionnel",
        "Proratisation correcte en cours d’année"
      ],
      erreurs: [
        "Appliquer le forfait sans accord",
        "Dépasser 218 jours sans contrepartie",
        "Oublier le suivi des jours",
        "Sous-rémunérer par rapport au minimum conventionnel"
      ],
      exercice: "Un cadre entre le 1er avril sur un forfait 218 jours. Explique comment proratiser son forfait et ses RTT pour l’année."
    }
  },
  {
    id: "12",
    slug: "avantages-nature",
    title: "12 — Avantages en nature et frais",
    level: "Expérimenté",
    duration: "45 min",
    status: "À valider",
    description: "Évaluation forfaitaire ou réelle, nourriture, logement, véhicule et frais professionnels.",
    content: {
      pourquoi: "Les avantages en nature (repas, logement, véhicule, etc.) font partie de la rémunération. Ils doivent être évalués et soumis aux cotisations sociales. Les frais professionnels, eux, peuvent être remboursés en franchise de cotisations s’ils correspondent à des dépenses professionnelles.",
      pourquoiChange: "Les barèmes forfaitaires des avantages en nature sont revalorisés chaque année (arrêté du 25 février 2025). Les règles d’évaluation (réel ou forfait) et les conditions d’exonération des frais professionnels évoluent avec les textes et la jurisprudence.",
      roleBulletin: "L’avantage en nature est ajouté au brut pour le calcul des cotisations et du net imposable, puis déduit avant le net à payer (le salarié l’a déjà reçu en nature). Les frais professionnels apparaissent en remboursement ou en abattement.",
      apparition: "Ligne d’avantage en nature (ajoutée puis déduite). Lignes de remboursement de frais ou abattement forfaitaire.",
      formules: [
        {
          cas: "Nourriture (forfait 2026)",
          formule: "5,50 € par repas ou 11,00 € par journée",
          note: "Dans HCR : minimum garanti par repas. Revalorisé chaque année."
        },
        {
          cas: "Logement / Véhicule",
          formule: "Évaluation au réel (valeur marché) ou au forfait selon barème Urssaf",
          note: "L’employeur choisit la méthode. Le forfait est un minimum."
        },
        {
          cas: "Frais professionnels",
          formule: "Remboursement sur justificatifs (franchise de cotisations) ou abattement forfaitaire",
          note: "Doivent correspondre à des dépenses professionnelles réelles. Plafonds selon nature."
        }
      ],
      objectifs: [
        "Distinguer avantages en nature et frais professionnels",
        "Connaître les modes d’évaluation (réel ou forfait)",
        "Savoir traiter correctement sur le bulletin",
        "Appliquer les règles d’exonération des frais"
      ],
      values: {
        pass: "48 900 €",
        pmss: "4 075 €",
        increase: "Barèmes revalorisés chaque année",
        source: "Arrêté du 25 février 2025 + BOSS / Urssaf",
        others: "Nourriture : 5,50 €/repas • Véhicule et logement : réel ou forfait"
      },
      warning: "L’évaluation forfaitaire est un minimum. Vérifier les barèmes en vigueur pour l’année. Les frais professionnels doivent être justifiés et professionnels pour être exonérés.",
      cas: "Un salarié déjeune gratuitement 20 jours dans le mois : avantage nourriture = 20 × 5,50 € = 110 €. Ce montant est ajouté au brut puis déduit avant le net à payer.",
      controles: [
        "Choix d’évaluation (réel ou forfait) cohérent",
        "Application des barèmes en vigueur",
        "Traitement correct sur le bulletin (ajout puis déduction)",
        "Justificatifs pour les frais professionnels",
        "Déclaration DSN"
      ],
      erreurs: [
        "Oublier de réintégrer l’avantage en nature dans le brut",
        "Utiliser un barème obsolète",
        "Exonérer des frais non professionnels",
        "Mal traiter la déduction avant le net à payer"
      ],
      exercice: "Un salarié bénéficie de 15 repas gratuits dans le mois et utilise un véhicule de fonction à titre privé. Explique comment évaluer et traiter ces avantages sur le bulletin."
    }
  },
  {
    id: "13",
    slug: "prevoyance-mutuelle",
    title: "13 — Prévoyance, mutuelle et retraite supplémentaire",
    level: "Expérimenté",
    duration: "50 min",
    status: "À valider",
    description: "Cotisations facultatives, exonérations, réintégration sociale et fiscale.",
    content: {
      pourquoi: "La prévoyance, la mutuelle (frais de santé) et la retraite supplémentaire complètent la protection sociale de base. Elles existent pour couvrir les risques (maladie, incapacité, décès, retraite) au-delà des régimes obligatoires.",
      pourquoiChange: "Les règles d’exonération sociale et fiscale évoluent (plafonds liés au PASS). À partir de 2027, les contributions patronales de santé, prévoyance et retraite supplémentaire sont intégrées dans le montant net social (décret n° 2026-1129).",
      roleBulletin: "Les cotisations salariales apparaissent en déduction. Les contributions patronales peuvent être exonérées dans certaines limites (réintégration sociale si dépassement). Elles impactent le net social à partir de 2027.",
      apparition: "Bloc cotisations facultatives (prévoyance, mutuelle, retraite supplémentaire). Mentions éventuelles de réintégration sociale ou fiscale.",
      formules: [
        {
          cas: "Exonération sociale prévoyance (2026)",
          formule: "6 % du PASS + 1,5 % de la rémunération brute, dans la limite de 12 % du PASS",
          note: "Au-delà : réintégration sociale. Caractère collectif et obligatoire obligatoire."
        },
        {
          cas: "Exonération sociale retraite supplémentaire",
          formule: "Le plus favorable entre 5 % du PASS et 5 % de la rémunération brute (plafonnée à 5 PASS)",
          note: "Au-delà : réintégration sociale."
        },
        {
          cas: "Net social à partir de 2027",
          formule: "Brut − cotisations salariales obligatoires + contributions patronales santé / prévoyance / retraite supplémentaire",
          note: "Changement majeur au 01/01/2027. Ne modifie pas le net versé."
        }
      ],
      objectifs: [
        "Distinguer prévoyance, mutuelle et retraite supplémentaire",
        "Connaître les conditions d’exonération (collectif et obligatoire)",
        "Comprendre la réintégration sociale et fiscale",
        "Anticiper l’impact sur le net social en 2027"
      ],
      values: {
        pass: "48 900 €",
        pmss: "4 075 €",
        increase: "Net social intègre les parts patronales dès 2027",
        source: "Code de la Sécurité sociale + décret n° 2026-1129",
        others: "Prévoyance : 6 % PASS + 1,5 % • Retraite supplémentaire : 5 % PASS ou 5 % brut"
      },
      warning: "Le régime doit être collectif et obligatoire pour bénéficier des exonérations. Vérifier les plafonds annuels. À partir de 2027, les contributions patronales augmentent le net social (impact possible sur RSA/prime d’activité).",
      cas: "Un régime de prévoyance collectif et obligatoire. Les contributions patronales sont exonérées dans la limite de 6 % du PASS + 1,5 % du brut. Au-delà, réintégration sociale.",
      controles: [
        "Caractère collectif et obligatoire",
        "Respect des plafonds d’exonération",
        "Réintégration sociale le cas échéant",
        "Impact sur le net social 2027",
        "Déclaration DSN"
      ],
      erreurs: [
        "Appliquer l’exonération sans caractère obligatoire",
        "Oublier la réintégration en cas de dépassement",
        "Ne pas intégrer les parts patronales dans le net social à partir de 2027",
        "Confondre exonération sociale et fiscale"
      ],
      exercice: "Explique la différence entre exonération sociale et réintégration sociale pour une prévoyance, et pourquoi le net social change en 2027."
    }
  },
  {
    id: "14",
    slug: "controles-regularisations",
    title: "14 — Contrôles et régularisations de paie",
    level: "Expérimenté",
    duration: "55 min",
    status: "À valider",
    description: "Contrôles pré-clôture, erreurs courantes et régularisations DSN.",
    content: {
      pourquoi: "Les contrôles et régularisations existent pour garantir l’exactitude des bulletins et des déclarations. Une erreur non corrigée peut entraîner des redressements Urssaf, des litiges salariés et des anomalies DSN.",
      pourquoiChange: "Les méthodes de correction évoluent avec la norme DSN (annule et remplace avant échéance, régularisation après). Les contrôles s’adaptent aux nouvelles règles (RGDU, net social 2027, etc.).",
      roleBulletin: "Un bulletin rectificatif ou une ligne de régularisation apparaît pour corriger une erreur passée. Cela impacte le net, les cotisations et le prélèvement à la source.",
      apparition: "Ligne de régularisation sur le bulletin. En DSN : bloc de régularisation rattaché à la période d’origine (ou annule et remplace).",
      formules: [
        {
          cas: "Avant échéance DSN",
          formule: "DSN « annule et remplace » (jusqu’à minuit la veille de l’échéance)",
          note: "Remplace entièrement la déclaration erronée."
        },
        {
          cas: "Après échéance",
          formule: "Régularisation dans la DSN suivante, rattachée au mois d’origine",
          note: "On applique les taux et plafonds de la période d’origine. Différentiel ou annulation + redéclaration."
        },
        {
          cas: "Contrôles pré-clôture",
          formule: "Comparaison N / N-1 + vérification assiettes, plafonds, absences, taux, PAS",
          note: "Liste de contrôles systématiques avant validation."
        }
      ],
      objectifs: [
        "Mettre en place des contrôles pré-clôture efficaces",
        "Identifier les erreurs courantes",
        "Maîtriser les méthodes de régularisation DSN",
        "Corriger correctement bulletin et déclaration"
      ],
      values: {
        pass: "48 900 €",
        pmss: "4 075 €",
        increase: "Méthodes de correction selon norme DSN",
        source: "Cahier technique DSN + bonnes pratiques Urssaf",
        others: "Annule et remplace avant échéance • Régularisation après"
      },
      warning: "Toujours rattacher la régularisation à la période d’origine et utiliser les paramètres de cette période. Vérifier la cohérence entre bulletin rectificatif et DSN.",
      cas: "Erreur d’assiette en janvier corrigée en mars : régularisation en DSN de mars rattachée à janvier, avec les taux et PMSS de janvier.",
      controles: [
        "Comparaison bulletins N / N-1",
        "Assiettes et plafonds corrects",
        "Absences et maintien bien traités",
        "Taux à jour",
        "Cohérence DSN / CRM"
      ],
      erreurs: [
        "Régulariser avec les paramètres du mois courant au lieu de la période d’origine",
        "Oublier le bulletin rectificatif",
        "Ne pas analyser les CRM",
        "Corriger uniquement en agrégé sans nominatif"
      ],
      exercice: "Une erreur de cotisation est détectée en février sur la paie de décembre. Explique comment tu la régularises (bulletin et DSN)."
    }
  },
  {
    id: "15",
    slug: "administration-personnel",
    title: "15 — Administration du personnel",
    level: "Expérimenté",
    duration: "50 min",
    status: "À valider",
    description: "Contrats, avenants, DPAE et formalités d’embauche.",
    content: {
      pourquoi: "L’administration du personnel structure la relation contractuelle et garantit le respect des obligations légales dès l’embauche. Elle permet de sécuriser les données qui alimentent la paie (contrat, temps de travail, rémunération, etc.).",
      pourquoiChange: "Les formalités évoluent (DPAE dématérialisée, informations à remettre au salarié, mentions obligatoires). Les types de contrats et avenants s’adaptent aux réformes du droit du travail.",
      roleBulletin: "Les éléments du contrat (salaire de base, durée du travail, classification) déterminent directement les lignes de rémunération et les proratisations sur le bulletin.",
      apparition: "Les données contractuelles alimentent le bulletin (taux horaire, forfait, classification). Les avenants modifient ces éléments en cours de contrat.",
      formules: [
        {
          cas: "DPAE",
          formule: "Déclaration préalable à l’embauche transmise à l’Urssaf avant l’embauche (au plus tôt 8 jours avant)",
          note: "Obligatoire. Contient date, heure, nature et durée du contrat, période d’essai éventuelle."
        },
        {
          cas: "Contrat de travail",
          formule: "CDI, CDD ou contrat spécifique + mentions obligatoires (poste, rémunération, durée, etc.)",
          note: "Écrit obligatoire dans de nombreux cas. Doit être remis au salarié."
        },
        {
          cas: "Avenant",
          formule: "Modification d’un élément essentiel du contrat (salaire, temps de travail, poste, etc.)",
          note: "Doit être accepté par le salarié. Impact immédiat ou différé sur la paie."
        }
      ],
      objectifs: [
        "Maîtriser les formalités d’embauche (DPAE, contrat)",
        "Distinguer les types de contrats et leurs impacts paie",
        "Gérer les avenants et modifications contractuelles",
        "Assurer la cohérence entre administration et paie"
      ],
      values: {
        pass: "48 900 €",
        pmss: "4 075 €",
        increase: "Formalités et mentions selon Code du travail",
        source: "Code du travail + Service-Public",
        others: "DPAE avant embauche • Contrat écrit dans de nombreux cas • Avenants pour modifications"
      },
      warning: "La DPAE doit être faite avant l’embauche. Toute modification essentielle du contrat nécessite un avenant. Vérifier la cohérence des données transmises en DSN.",
      cas: "Embauche en CDI le 1er du mois : DPAE transmise avant, contrat signé, données intégrées dans le logiciel de paie pour le premier bulletin.",
      controles: [
        "DPAE transmise dans les délais",
        "Contrat signé et mentions complètes",
        "Cohérence des données contrat / paie / DSN",
        "Avenants correctement appliqués",
        "Archivage des documents"
      ],
      erreurs: [
        "Oublier la DPAE",
        "Appliquer une modification sans avenant",
        "Incohérence entre contrat et bulletin",
        "Ne pas remettre les informations obligatoires au salarié"
      ],
      exercice: "Un salarié passe de 35 h à 28 h en cours de mois. Explique les formalités à effectuer et l’impact sur le bulletin."
    }
  },
  {
    id: "16",
    slug: "prelevement-source",
    title: "16 — Prélèvement à la source et fiscalité",
    level: "Expérimenté",
    duration: "50 min",
    status: "À valider",
    description: "Taux personnalisé, taux neutre, base imposable et cas particuliers.",
    content: {
      pourquoi: "Le prélèvement à la source (PAS) permet de collecter l’impôt sur le revenu au fil de l’année. Il existe pour éviter les régularisations importantes en fin d’année et adapter le prélèvement à la situation du foyer.",
      pourquoiChange: "Les grilles de taux neutre et les abattements (contrats courts) sont revalorisés chaque année. Les taux personnalisés sont transmis mensuellement via CRM DGFiP.",
      roleBulletin: "Le PAS apparaît en bas du bulletin comme une déduction du net à payer. Il est calculé sur le net imposable.",
      apparition: "Ligne « Prélèvement à la source » avec le taux appliqué et le montant. Mention du taux personnalisé ou neutre.",
      formules: [
        {
          cas: "Taux personnalisé",
          formule: "Net imposable × taux transmis par la DGFiP (CRM mensuel)",
          note: "Prioritaire. Mis à jour mensuellement."
        },
        {
          cas: "Taux neutre (défaut)",
          formule: "Net imposable × taux de la grille selon la tranche",
          note: "Appliqué si pas de taux personnalisé. Grille 2026 : 0 % jusqu’à 1 635 €, puis progressif."
        },
        {
          cas: "Contrats courts (< 2 mois)",
          formule: "(Net imposable − abattement) × taux neutre",
          note: "Abattement 2026 : 748 €, puis 766 € (juin), puis 778 € (décembre)."
        }
      ],
      objectifs: [
        "Distinguer taux personnalisé et taux neutre",
        "Calculer le PAS selon la base et le taux",
        "Connaître les cas particuliers (contrats courts, HS exonérées)",
        "Traiter correctement le PAS sur le bulletin et en DSN"
      ],
      values: {
        pass: "48 900 €",
        pmss: "4 075 €",
        increase: "Grille taux neutre 2026",
        source: "Article 204 H du CGI + BOI",
        others: "Taux personnalisé via CRM • Taux neutre par défaut • Abattement contrats courts"
      },
      warning: "Toujours appliquer le taux transmis par CRM en priorité. Vérifier les abattements pour les contrats courts. Les heures supplémentaires exonérées sont hors base (plafond 7 500 €).",
      cas: "Un salarié avec un net imposable de 2 000 € et un taux personnalisé de 5 % : PAS = 100 €. Sans taux personnalisé, application du taux neutre de la grille.",
      controles: [
        "Taux appliqué (personnalisé ou neutre)",
        "Base correcte (net imposable)",
        "Abattement contrats courts",
        "Cohérence avec le CRM DGFiP",
        "Déclaration DSN"
      ],
      erreurs: [
        "Appliquer le taux neutre alors qu’un taux personnalisé est disponible",
        "Oublier l’abattement pour les contrats courts",
        "Inclure les HS exonérées dans la base",
        "Ne pas mettre à jour le taux mensuellement"
      ],
      exercice: "Un salarié a un net imposable de 2 500 € et aucun taux personnalisé transmis. Explique comment déterminer le taux et calculer le PAS."
    }
  },
  {
    id: "17",
    slug: "controles-urssaf",
    title: "17 — Contrôles Urssaf et contentieux",
    level: "Expérimenté",
    duration: "55 min",
    status: "À valider",
    description: "Déroulement du contrôle, redressement et voies de recours.",
    content: {
      pourquoi: "Les contrôles Urssaf vérifient l’exactitude des assiettes et des cotisations. Ils existent pour sécuriser le financement de la protection sociale et détecter les erreurs ou irrégularités.",
      pourquoiChange: "Les procédures et délais évoluent (période contradictoire, recours amiable). Les majorations peuvent être renforcées en cas de travail dissimulé.",
      roleBulletin: "Le contrôle porte sur les données des bulletins et des DSN. Un redressement peut entraîner des régularisations rétroactives.",
      apparition: "Lettre d’observations, mise en demeure, éventuel redressement. Impact possible sur les bulletins rectificatifs.",
      formules: [
        {
          cas: "Période contradictoire",
          formule: "30 jours pour répondre à la lettre d’observations (60 jours sur demande)",
          note: "Étape décisive pour contester chef par chef."
        },
        {
          cas: "Recours amiable",
          formule: "Saisine de la commission de recours amiable (CRA) dans les 2 mois de la mise en demeure",
          note: "Préalable obligatoire avant saisine du juge."
        },
        {
          cas: "Contentieux judiciaire",
          formule: "Saisine du pôle social du tribunal judiciaire dans les 2 mois de la décision CRA ou rejet implicite",
          note: "Dernière voie de recours."
        }
      ],
      objectifs: [
        "Comprendre le déroulement d’un contrôle Urssaf",
        "Connaître les étapes du redressement",
        "Maîtriser les voies de recours et leurs délais",
        "Préparer une défense efficace"
      ],
      values: {
        pass: "48 900 €",
        pmss: "4 075 €",
        increase: "Délai de reprise généralement 3 ans",
        source: "Code de la Sécurité sociale L.243-7 et suivants",
        others: "Période contradictoire 30/60 jours • CRA 2 mois • Tribunal 2 mois"
      },
      warning: "Respecter strictement les délais. La période contradictoire est cruciale. Un recours amiable est obligatoire avant le contentieux judiciaire.",
      cas: "Réception d’une lettre d’observations : répondre dans les 30 jours avec justificatifs, chef par chef, avant toute mise en demeure.",
      controles: [
        "Respect des délais de réponse",
        "Justificatifs complets",
        "Cohérence des données transmises",
        "Suivi des recours",
        "Archivage des échanges"
      ],
      erreurs: [
        "Ne pas répondre dans les délais",
        "Contester de manière globale sans détail",
        "Oublier le recours amiable avant le juge",
        "Ne pas conserver les justificatifs"
      ],
      exercice: "Tu reçois une lettre d’observations Urssaf. Explique les étapes à suivre et les délais à respecter pour contester."
    }
  },
  {
    id: "18",
    slug: "synthese-cas-pratiques",
    title: "18 — Synthèse et cas pratiques transverses",
    level: "Expérimenté",
    duration: "60 min",
    status: "À valider",
    description: "Mise en situation complète intégrant plusieurs thèmes de paie.",
    content: {
      pourquoi: "La synthèse permet de relier les notions apprises (cotisations, absences, temps de travail, fin de contrat, DSN, etc.) dans des situations réelles et complexes.",
      pourquoiChange: "Les cas pratiques évoluent avec les réformes (net social 2027, RGDU, normes DSN). Ils servent à valider la maîtrise globale.",
      roleBulletin: "Un cas complet impacte plusieurs blocs du bulletin (rémunération, absences, cotisations, nets, PAS) et génère une DSN cohérente.",
      apparition: "Bulletin complet + éventuels documents de sortie + DSN mensuelle ou événementielle.",
      formules: [
        {
          cas: "Cas complet (entrée + temps partiel + absence)",
          formule: "Proratisation PMSS + majorations + IJSS/maintien + nets + PAS",
          note: "Appliquer successivement toutes les règles apprises."
        },
        {
          cas: "Sortie avec ICCP et rupture",
          formule: "ICCP (dixième vs maintien) + indemnité de rupture + documents + DSN",
          note: "Comparer les méthodes et appliquer les exonérations."
        }
      ],
      objectifs: [
        "Articuler plusieurs notions dans un cas réel",
        "Vérifier la cohérence globale d’un bulletin et d’une DSN",
        "Identifier les points de vigilance transverses",
        "Préparer une validation opérationnelle"
      ],
      values: {
        pass: "48 900 €",
        pmss: "4 075 €",
        increase: "Intégration de toutes les évolutions 2027",
        source: "Synthèse des modules précédents",
        others: "Cas multi-thèmes • Contrôles croisés"
      },
      warning: "Toujours croiser les informations (contrat, absences, taux, DSN). Une erreur en amont se propage sur tout le bulletin et la déclaration.",
      cas: "Salarié en temps partiel qui entre en cours de mois, a une absence maladie et sort en fin de mois : appliquer proratisation, IJSS, ICCP et DSN de sortie.",
      controles: [
        "Cohérence de bout en bout",
        "Application correcte de toutes les règles",
        "Documents et DSN complets",
        "Points de vigilance identifiés"
      ],
      erreurs: [
        "Traiter les éléments isolément",
        "Oublier une proratisation ou une comparaison",
        "Ne pas vérifier la DSN",
        "Ignorer les évolutions 2027"
      ],
      exercice: "Construis un mini-cas intégrant entrée en cours de mois, temps partiel et absence. Liste les points de calcul et de contrôle."
    }
  },
  {
    id: "19",
    slug: "evolutions-2027",
    title: "19 — Évolutions 2027 et veille réglementaire",
    level: "Expérimenté",
    duration: "50 min",
    status: "À valider",
    description: "Principales évolutions 2027 et méthode de veille.",
    content: {
      pourquoi: "La veille réglementaire permet d’anticiper et d’appliquer correctement les changements (PASS, net social, DSN, etc.). Elle existe pour éviter les erreurs et les redressements.",
      pourquoiChange: "Les règles évoluent chaque année via la LFSS, les décrets, le BOSS et les cahiers techniques DSN. Certaines évolutions sont majeures (ex. net social 2027).",
      roleBulletin: "Les évolutions impactent directement les calculs (plafonds, taux, nets) et les mentions obligatoires du bulletin.",
      apparition: "Mises à jour des paramètres dans le logiciel de paie, nouvelles lignes ou mentions, et adaptation des DSN.",
      formules: [
        {
          cas: "Net social 2027",
          formule: "Brut − cotisations salariales obligatoires + contributions patronales santé / prévoyance / retraite supplémentaire",
          note: "Changement majeur au 01/01/2027. Ne modifie pas le net versé."
        },
        {
          cas: "PASS / PMSS 2027",
          formule: "48 900 € annuel / 4 075 € mensuel (+1,74 %)",
          note: "Annoncé le 16/10/2026. Arrêté à publier avant fin 2026."
        },
        {
          cas: "Norme DSN CT2027",
          formule: "Application aux périodes à partir du 01/01/2027",
          note: "Certaines rubriques modifiées ou supprimées."
        }
      ],
      objectifs: [
        "Connaître les principales évolutions 2027",
        "Comprendre l’impact du net social et du PASS",
        "Mettre en place une veille efficace (BOSS, Urssaf, LFSS)",
        "Anticiper les adaptations logicielles et de process"
      ],
      values: {
        pass: "48 900 €",
        pmss: "4 075 €",
        increase: "Net social inclut parts patronales dès 2027",
        source: "BOSS + décret n° 2026-1129 + communiqué 16/10/2026",
        others: "Norme CT2027 • Veille continue nécessaire"
      },
      warning: "Toujours vérifier les textes officiels (BOSS, arrêtés, décrets) avant application. Distinguer annonces et textes définitifs. Archiver les sources.",
      cas: "Dès janvier 2027, le net social augmente pour les salariés bénéficiant d’une mutuelle ou prévoyance patronale, sans changer le net versé. Informer les salariés concernés (impact RSA/prime d’activité).",
      controles: [
        "Sources officielles consultées et archivées",
        "Paramètres logiciel mis à jour",
        "Communication aux salariés si nécessaire",
        "Cohérence des DSN",
        "Veille continue"
      ],
      erreurs: [
        "Appliquer une annonce sans texte officiel",
        "Oublier de mettre à jour le logiciel",
        "Ne pas informer les salariés sur le net social",
        "Ignorer les évolutions DSN"
      ],
      exercice: "Cite trois évolutions majeures de 2027 et explique comment tu organises ta veille pour les appliquer correctement."
    }
  },
  {
    id: "20",
    slug: "quiz-validation",
    title: "20 — Quiz et validation finale",
    level: "Expérimenté",
    duration: "45 min",
    status: "À valider",
    description: "Évaluation des connaissances et validation globale.",
    content: {
      pourquoi: "Le quiz et la validation finale permettent de mesurer la maîtrise des notions et de détecter les points à renforcer avant la mise en pratique.",
      pourquoiChange: "Les questions intègrent les évolutions 2027 pour rester à jour.",
      roleBulletin: "Les questions portent sur la lecture et le contrôle d’un bulletin complet, ainsi que sur les déclarations associées.",
      apparition: "Questions à choix multiples, cas pratiques et points de vigilance.",
      formules: [
        {
          cas: "Exemple de question",
          formule: "Quelle est la principale évolution du montant net social au 01/01/2027 ?",
          note: "Réponse : inclusion des contributions patronales de santé, prévoyance et retraite supplémentaire."
        },
        {
          cas: "Exemple de cas",
          formule: "Salarié en temps partiel avec absence : quels éléments proratiser ?",
          note: "PMSS, SMIC de référence RGDU, etc."
        }
      ],
      objectifs: [
        "Évaluer la maîtrise globale des modules",
        "Identifier les points de vigilance",
        "Valider la capacité à appliquer les règles 2027",
        "Préparer la mise en pratique opérationnelle"
      ],
      values: {
        pass: "48 900 €",
        pmss: "4 075 €",
        increase: "Intégration des évolutions 2027",
        source: "Synthèse de l’ensemble des modules",
        others: "Quiz multi-niveaux • Cas pratiques"
      },
      warning: "Ce quiz est un outil d’auto-évaluation. Les réponses doivent être vérifiées avec les sources officielles avant application en production.",
      cas: "Un quiz type peut inclure : calcul d’un PMSS proratisé, impact du net social 2027, délai de réponse à une lettre d’observations Urssaf, etc.",
      controles: [
        "Compréhension des notions clés",
        "Application correcte des formules",
        "Connaissance des évolutions 2027",
        "Points de vigilance identifiés"
      ],
      erreurs: [
        "Confondre les notions (net social / net à payer)",
        "Oublier les proratisations",
        "Ignorer les délais de recours",
        "Ne pas croiser les informations"
      ],
      exercice: "Rédige 3 questions de quiz (une sur le PMSS, une sur le net social 2027, une sur les contrôles Urssaf) avec leurs réponses."
    }
  },
  {
    id: "21",
    slug: "boite-outils",
    title: "21 — Boîte à outils et modèles",
    level: "Expérimenté",
    duration: "40 min",
    status: "À valider",
    description: "Modèles de documents, checklists et outils pratiques.",
    content: {
      pourquoi: "Une boîte à outils centralise les documents types et les checklists pour gagner du temps et sécuriser les process (DPAE, avenants, sorties, contrôles).",
      pourquoiChange: "Les modèles évoluent avec les textes (mentions obligatoires, documents de sortie 2027, etc.).",
      roleBulletin: "Les outils aident à vérifier la cohérence entre contrat, bulletin et DSN.",
      apparition: "Checklists, modèles de courriers, listes de contrôles pré-clôture.",
      formules: [
        {
          cas: "Checklist embauche",
          formule: "DPAE + contrat + mentions obligatoires + intégration logiciel",
          note: "À adapter selon le type de contrat."
        },
        {
          cas: "Checklist sortie",
          formule: "ICCP + documents de fin de contrat + DSN événementielle",
          note: "Comparer dixième et maintien."
        },
        {
          cas: "Checklist contrôle Urssaf",
          formule: "Délais + justificatifs + recours amiable",
          note: "Respecter les étapes et les délais."
        }
      ],
      objectifs: [
        "Disposer de modèles et checklists opérationnels",
        "Sécuriser les process d’embauche et de sortie",
        "Faciliter les contrôles et régularisations",
        "Adapter les outils aux évolutions 2027"
      ],
      values: {
        pass: "48 900 €",
        pmss: "4 075 €",
        increase: "Outils adaptés aux évolutions 2027",
        source: "Bonnes pratiques + sources officielles",
        others: "Checklists embauche / sortie / contrôles"
      },
      warning: "Les modèles sont des aides. Toujours les adapter à la situation et vérifier les textes en vigueur. Archiver les justificatifs.",
      cas: "Une checklist de sortie inclut : calcul ICCP (deux méthodes), remise des documents, DSN de fin de contrat et archivage.",
      controles: [
        "Modèles à jour",
        "Checklists complètes",
        "Cohérence avec les modules",
        "Adaptabilité aux cas particuliers"
      ],
      erreurs: [
        "Utiliser un modèle obsolète",
        "Oublier une étape de checklist",
        "Ne pas adapter à la situation",
        "Ne pas archiver les documents"
      ],
      exercice: "Liste les éléments d’une checklist de sortie et explique pourquoi la comparaison dixième/maintien est indispensable."
    }
  },
  {
    id: "22",
    slug: "outils-numeriques",
    title: "22 — Outils numériques et logiciels de paie",
    level: "Expérimenté",
    duration: "45 min",
    status: "À valider",
    description: "Logiciels de paie, paramétrage et contrôles DSN.",
    content: {
      pourquoi: "Les logiciels de paie automatisent les calculs, génèrent les bulletins et produisent les DSN. Ils existent pour sécuriser et gagner en productivité, tout en nécessitant un paramétrage et des contrôles humains.",
      pourquoiChange: "Les logiciels doivent intégrer les évolutions annuelles (PASS, taux, normes DSN CT2027, modèle de bulletin 2027). Les éditeurs publient des mises à jour régulières.",
      roleBulletin: "Le logiciel produit le bulletin conforme au modèle obligatoire et alimente la DSN. Les paramètres (taux, plafonds, règles) déterminent le résultat.",
      apparition: "Bulletins générés, fichiers DSN, CRM de retour, états de contrôle.",
      formules: [
        {
          cas: "Paramétrage clé",
          formule: "Mise à jour des taux, plafonds (PMSS 4 075 €), règles RGDU, net social 2027",
          note: "Vérifier après chaque mise à jour éditeur."
        },
        {
          cas: "Contrôle DSN",
          formule: "Utiliser les outils de contrôle (DSNLint ou équivalent) avant dépôt",
          note: "Détecter les anomalies avant transmission."
        },
        {
          cas: "Modèle de bulletin 2027",
          formule: "Respect du nouveau modèle officiel obligatoire",
          note: "Les logiciels l’appliquent automatiquement dans la plupart des cas."
        }
      ],
      objectifs: [
        "Comprendre le rôle et les limites des logiciels de paie",
        "Savoir paramétrer et vérifier les évolutions 2027",
        "Utiliser les outils de contrôle DSN",
        "Maintenir une vigilance humaine sur les calculs"
      ],
      values: {
        pass: "48 900 €",
        pmss: "4 075 €",
        increase: "Mises à jour logicielles pour 2027",
        source: "Éditeurs + cahier technique DSN",
        others: "Contrôles DSNLint ou équivalent • Modèle bulletin 2027"
      },
      warning: "Le logiciel n’est pas infaillible. Toujours contrôler les paramètres après mise à jour et analyser les CRM. La responsabilité reste celle de l’employeur.",
      cas: "Après mise à jour du logiciel pour 2027, vérifier que le PMSS est bien à 4 075 € et que le net social intègre les parts patronales.",
      controles: [
        "Paramètres à jour (taux, plafonds)",
        "Contrôle DSN avant dépôt",
        "Cohérence bulletins / DSN",
        "Analyse des CRM",
        "Archivage des preuves de paramétrage"
      ],
      erreurs: [
        "Faire confiance aveuglément au logiciel",
        "Oublier de vérifier après mise à jour",
        "Ignorer les CRM",
        "Ne pas tester les cas particuliers (prorata, absences)"
      ],
      exercice: "Liste trois points à vérifier dans ton logiciel après la mise à jour 2027, et explique pourquoi."
    }
  },
  {
    id: "23",
    slug: "management-paie",
    title: "23 — Management de la paie et organisation",
    level: "Expérimenté",
    duration: "50 min",
    status: "À valider",
    description: "Organisation du service paie, planning, contrôles et communication.",
    content: {
      pourquoi: "Le management de la paie organise les process, les contrôles et la communication pour garantir la fiabilité des bulletins et des déclarations. Il existe pour réduire les risques et améliorer l’efficacité.",
      pourquoiChange: "Les process évoluent avec les outils (logiciels, DSN) et les réformes. Une bonne organisation permet d’absorber les changements (net social 2027, normes DSN, etc.).",
      roleBulletin: "Une organisation claire permet de produire des bulletins justes et de détecter les erreurs avant clôture.",
      apparition: "Planning de clôture, checklists, points de contrôle, communication avec les salariés et les managers.",
      formules: [
        {
          cas: "Planning de clôture",
          formule: "Collecte des variables → calcul → contrôles → validation → transmission DSN → virement",
          note: "Définir des échéances internes strictes."
        },
        {
          cas: "Contrôles croisés",
          formule: "Comparaison N/N-1 + points de vigilance (entrées/sorties, absences, taux)",
          note: "Systématiser avant validation."
        },
        {
          cas: "Communication",
          formule: "Informer les salariés des évolutions (net social 2027) et des impacts",
          note: "Anticiper les questions."
        }
      ],
      objectifs: [
        "Organiser le process de paie de bout en bout",
        "Mettre en place des contrôles efficaces",
        "Gérer la communication interne",
        "Anticiper les évolutions réglementaires"
      ],
      values: {
        pass: "48 900 €",
        pmss: "4 075 €",
        increase: "Organisation adaptée aux évolutions 2027",
        source: "Bonnes pratiques de gestion de paie",
        others: "Planning + checklists + communication"
      },
      warning: "Une bonne organisation réduit les risques, mais ne remplace pas la vigilance sur les calculs et les textes. Documenter les process.",
      cas: "Planning type : J-5 collecte des variables, J-3 calcul et contrôles, J-1 validation et DSN, J0 virement.",
      controles: [
        "Planning respecté",
        "Checklists utilisées",
        "Contrôles croisés effectués",
        "Communication faite",
        "Archivage des preuves"
      ],
      erreurs: [
        "Ne pas planifier les échéances",
        "Oublier les contrôles",
        "Ne pas communiquer les évolutions",
        "Ne pas documenter les process"
      ],
      exercice: "Propose un planning de clôture pour un mois type et liste trois points de contrôle indispensables."
    }
  }
];

export const news = [
  {
    id: 1,
    category: "BOSS / Paramètres",
    title: "PASS et PMSS 2027",
    date: "16/10/2026",
    excerpt: "Le plafond annuel sera fixé à 48 900 € au 1er janvier 2027 (+1,74 %). Un arrêté sera publié avant fin 2026."
  },
  {
    id: 2,
    category: "DSN",
    title: "Évolutions déclaratives",
    date: "À vérifier",
    excerpt: "Suivi des versions de norme et des calendriers. Distinguer annonces et obligations applicables."
  }
];
