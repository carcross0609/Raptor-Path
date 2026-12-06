import type { VocabCard } from '../types';
import { DEFAULT_EASE } from '../lib/srs';

/** 300 original word/definition pairs at a college-entrance level. Format: word|definition */
const RAW = `
abate|to become less intense or widespread
aberration|a departure from what is normal or expected
abhor|to regard with strong disgust
abridge|to shorten a text while keeping its meaning
abstain|to choose not to do or have something
acquiesce|to accept something reluctantly without protest
acrimony|bitterness or ill feeling in speech or manner
acumen|the ability to make quick, sound judgments
adamant|refusing to change one's mind
adept|very skilled at something
admonish|to warn or reprimand firmly
adroit|clever or skillful with the hands or mind
adversity|a period of difficulty or misfortune
advocate|to publicly support a cause or policy
aesthetic|concerned with beauty or its appreciation
affable|friendly and easy to talk to
aggregate|a whole formed by combining several parts
alacrity|cheerful eagerness and speed
alleviate|to make pain or a problem less severe
aloof|distant and not friendly
altruism|unselfish concern for the welfare of others
ambiguous|open to more than one interpretation
ameliorate|to make something bad better
amiable|having a pleasant, friendly manner
amorphous|without a clear shape or form
anachronism|something placed in the wrong time period
analogous|comparable in certain respects
anecdote|a short, often personal story
animosity|strong hostility
anomaly|something that deviates from the standard
antagonize|to cause someone to become hostile
antithesis|the direct opposite of something
apathy|a lack of interest or concern
appease|to calm someone by giving in to demands
apprehensive|anxious that something bad will happen
arbitrary|based on random choice rather than reason
arcane|understood by only a few people
ardent|very enthusiastic or passionate
arduous|requiring great effort; difficult
articulate|able to express ideas clearly
ascertain|to find out for certain
assiduous|showing great care and steady effort
astute|sharp at judging situations to one's advantage
attenuate|to reduce the force or amount of something
audacious|willing to take bold risks
augment|to make larger by adding to
austere|severe, plain or without comfort
autonomous|acting independently; self-governing
avarice|extreme greed for wealth
aversion|a strong dislike
banal|so ordinary as to be boring
belie|to give a false impression of
belligerent|hostile and eager to fight
benevolent|well-meaning and kind
benign|gentle; not harmful
berate|to scold angrily
bolster|to support or strengthen
bombastic|using pompous, inflated language
boorish|rough and bad-mannered
brevity|the quality of being brief
burgeon|to grow or expand quickly
cacophony|a harsh mixture of sounds
cajole|to persuade with flattery
callous|showing cruel disregard for others
candor|honest, open speech
capitulate|to stop resisting; surrender
capricious|changing mood or behavior suddenly
castigate|to criticize severely
catalyst|something that speeds up change
caustic|sarcastic in a hurtful way; able to burn
censure|formal, strong disapproval
cerebral|intellectual rather than emotional
chagrin|annoyance caused by failure or embarrassment
charlatan|a person falsely claiming skill or knowledge
circumspect|careful to consider all risks
circumvent|to find a way around an obstacle
clandestine|kept secret, often because illicit
coalesce|to come together to form one whole
cogent|clear, logical and convincing
cognizant|having knowledge or awareness
coherent|logical and consistent
collaborate|to work jointly with others
colloquial|used in ordinary conversation
complacent|smugly satisfied and unaware of danger
comprehensive|including all or nearly all elements
concede|to admit something is true after denying it
concise|giving a lot of information in few words
condone|to accept or allow behavior considered wrong
conducive|making a certain outcome likely
confluence|a place or point where things join
conjecture|an opinion formed without full proof
conscientious|wishing to do one's work well and thoroughly
consensus|general agreement
contentious|likely to cause an argument
contrite|feeling sorry for wrongdoing
conventional|following accepted standards
convoluted|extremely complex and hard to follow
copious|abundant in supply
corroborate|to confirm with evidence
credible|able to be believed
credulous|too ready to believe things
culpable|deserving blame
cursory|hasty and not thorough
curtail|to cut short or reduce
cynical|believing people act only from self-interest
dearth|a scarcity or lack
debilitate|to severely weaken
decorum|proper, polite behavior
deference|polite respect and submission
deleterious|causing harm or damage
delineate|to describe or outline precisely
demagogue|a leader who exploits emotions and prejudice
denounce|to publicly declare something wrong
deplete|to use up the supply of
deride|to mock or ridicule
derivative|copied or adapted from another source
despondent|in low spirits from loss of hope
deter|to discourage someone from acting
devious|showing a skillful use of underhanded tactics
dexterity|skill in performing tasks, especially with hands
diatribe|a bitter verbal attack
dichotomy|a division into two contrasting parts
didactic|intended to teach a lesson
diffident|shy and lacking self-confidence
digress|to wander from the main subject
diligent|showing careful, persistent effort
discern|to perceive or recognize something
discord|disagreement between people
discrepancy|a lack of agreement between facts
disdain|the feeling that something is unworthy
disparate|essentially different in kind
disseminate|to spread information widely
divergent|tending to be different or develop differently
dogmatic|insisting one's beliefs are undeniably true
dormant|temporarily inactive
dubious|doubtful or suspect
duplicity|deceitfulness
eclectic|drawing from a wide range of sources
efficacy|the ability to produce an intended result
effrontery|shameless boldness
egregious|outstandingly bad
elated|extremely happy
elicit|to draw out a response
eloquent|fluent and persuasive in speaking or writing
elusive|difficult to find, catch or achieve
embellish|to add details to make more attractive
emulate|to match or surpass by imitating
encumber|to burden or hinder
endemic|regularly found in a certain area or group
enervate|to drain of energy
enigma|a person or thing that is mysterious
ephemeral|lasting a very short time
equanimity|calmness under stress
equivocal|deliberately unclear
erratic|unpredictable and irregular
erudite|having great knowledge from study
esoteric|intended for a small group with special knowledge
euphemism|a mild word used in place of a harsh one
exacerbate|to make a problem worse
exemplary|serving as a desirable model
exonerate|to clear someone of blame
expedient|convenient and practical, possibly improper
explicit|stated clearly and in detail
extol|to praise enthusiastically
extraneous|irrelevant or unrelated
facetious|treating serious issues with humor
facilitate|to make an action easier
fallacy|a mistaken belief or faulty reasoning
fastidious|very attentive to accuracy and detail
feasible|possible to do easily or conveniently
fervent|having intense feeling
fickle|changing loyalties frequently
flagrant|conspicuously offensive
fledgling|new and inexperienced
flout|to openly disregard a rule
foment|to stir up trouble
formidable|inspiring respect through size or power
fortitude|courage in pain or adversity
frugal|economical with money or food
futile|incapable of producing a useful result
garrulous|excessively talkative
gratuitous|uncalled for; lacking good reason
gregarious|fond of company; sociable
guile|sly or cunning intelligence
hackneyed|overused and unoriginal
hapless|unfortunate
harbinger|a sign of something to come
haughty|arrogantly superior
hedonist|a person devoted to pleasure
heresy|belief contrary to accepted doctrine
hiatus|a pause or break in continuity
hubris|excessive pride or self-confidence
hypothetical|based on a suggested idea, not fact
iconoclast|a person who attacks cherished beliefs
idiosyncrasy|a personal peculiarity
impartial|treating all sides equally
impeccable|in accordance with the highest standards
impede|to delay or block progress
imperative|of vital importance
impetuous|acting quickly without thought
implacable|unable to be calmed
implicit|suggested though not directly expressed
impudent|not showing due respect
inadvertent|not resulting from deliberate planning
incessant|continuing without pause
incongruous|out of place or inconsistent
incorrigible|not able to be corrected or reformed
indifferent|having no particular interest
indolent|wanting to avoid activity; lazy
indomitable|impossible to defeat
induce|to bring about or persuade
inept|lacking skill
inexorable|impossible to stop or prevent
infallible|incapable of making mistakes
ingenious|clever, original and inventive
inherent|existing as a permanent quality
innate|inborn; natural
innocuous|not harmful or offensive
insatiable|impossible to satisfy
insidious|proceeding harmfully in a subtle way
insipid|lacking flavor or interest
integrity|the quality of being honest and moral
intrepid|fearless; adventurous
intrinsic|belonging naturally; essential
inundate|to overwhelm with things to handle
invoke|to call upon, as an authority or rule
irascible|easily made angry
jeopardize|to put into danger
judicious|having good judgment
juxtapose|to place side by side for contrast
laconic|using very few words
latent|existing but not yet developed
laudable|deserving praise
lethargic|sluggish and apathetic
levity|humor about a serious matter
lucid|clearly expressed; easy to understand
magnanimous|generous or forgiving
malevolent|wishing harm to others
malleable|easily shaped or influenced
meticulous|showing great attention to detail
mitigate|to make less severe
mollify|to soothe someone's anger
morose|sullen and ill-tempered
mundane|lacking interest; ordinary
munificent|very generous
myriad|countless or extremely great in number
nebulous|vague or ill-defined
negligent|failing to take proper care
nonchalant|appearing calm and unconcerned
notorious|famous for something bad
novice|a beginner
nuance|a subtle difference in meaning
obdurate|stubbornly refusing to change
oblivious|not aware of what is happening
obscure|not well known; unclear
obsolete|no longer in use
obstinate|stubborn
ominous|suggesting something bad will happen
opaque|not able to be seen through; hard to understand
opportune|well-timed
opulent|rich and luxurious
ostentatious|designed to impress through display
paradigm|a typical model or pattern
paradox|a statement that seems to contradict itself
paragon|a model of excellence
partisan|strongly supporting one side
paucity|a small or insufficient amount
pedantic|overly concerned with minor rules or details
penchant|a strong liking for something
perfunctory|done as a routine, with little care
pernicious|having a harmful effect, especially gradually
perseverance|persistence despite difficulty
pertinent|relevant to the matter at hand
pervasive|spreading widely throughout
petulant|childishly sulky
pithy|brief but full of meaning
placate|to make less angry
plausible|seeming reasonable or probable
pragmatic|dealing with things practically
precarious|not securely held; dangerous
precedent|an earlier event used as an example
precipitate|to cause something to happen suddenly
preclude|to prevent from happening
precocious|showing advanced abilities at an early age
predilection|a preference
prevalent|widespread
prodigious|remarkably large or impressive
proficient|competent or skilled
profound|very great or deep
proliferate|to increase rapidly in number
propensity|a natural tendency
prudent|acting with care for the future
punctilious|showing great attention to proper behavior
quandary|a state of uncertainty over what to do
querulous|complaining in a petulant way
quintessential|representing the perfect example
rancor|bitterness or resentment
recalcitrant|uncooperative toward authority
reciprocate|to respond to a gesture with a similar one
reclusive|avoiding the company of others
rectify|to put right
redundant|no longer needed; repetitive
refute|to prove a statement wrong
relegate|to assign to a lower position
relinquish|to voluntarily give up
remorse|deep regret for a wrong committed
renounce|to formally give up a claim or belief
replete|filled or well supplied
reprehensible|deserving condemnation
repudiate|to refuse to accept
resilient|able to recover quickly from difficulty
resolute|determined and unwavering
reticent|not revealing thoughts easily
reverent|showing deep respect
rhetoric|persuasive speaking or writing
rigorous|extremely thorough and careful
sagacious|wise and showing good judgment
salient|most noticeable or important
sanction|official permission, or a penalty
scrupulous|careful to do what is right
scrutinize|to examine closely
sedentary|involving much sitting and little exercise
serene|calm and peaceful
skeptical|not easily convinced
solicitous|showing care or concern
sporadic|occurring at irregular intervals
spurious|false or fake
stagnant|showing no activity or growth
staunch|loyal and committed
stoic|enduring hardship without complaint
substantiate|to provide evidence for
subtle|so delicate as to be hard to notice
succinct|briefly and clearly expressed
superfluous|unnecessary; more than enough
surreptitious|kept secret because it would not be approved
sycophant|a person who flatters to gain advantage
tacit|understood without being stated
tangible|able to be touched; real
temperate|showing moderation
tenacious|holding firmly; persistent
tentative|not certain or fixed
terse|abrupt and brief
torpid|mentally or physically inactive
tractable|easy to control or influence
transient|lasting only a short time
trepidation|a feeling of fear about what may happen
trivial|of little importance
truculent|eager to argue or fight
ubiquitous|present everywhere
unprecedented|never done or known before
unscrupulous|having no moral principles
urbane|polished and courteous
vacillate|to waver between opinions
venerable|accorded great respect because of age or wisdom
veracity|truthfulness
verbose|using more words than needed
viable|capable of working successfully
vigilant|keeping careful watch for danger
vindicate|to clear of blame or suspicion
virulent|extremely severe or harmful
vociferous|loud and forceful in expressing opinions
volatile|liable to change rapidly and unpredictably
voracious|wanting great quantities of something
wary|cautious about possible dangers
zealous|showing great energy for a cause
`;

export const VOCAB_PAIRS: { word: string; definition: string }[] = RAW.trim()
  .split('\n')
  .map((line) => {
    const [word, definition] = line.split('|');
    return { word: word.trim(), definition: definition.trim() };
  });

export function seedVocabCards(today: string): VocabCard[] {
  return VOCAB_PAIRS.map((p, i) => ({
    id: `v-${String(i + 1).padStart(3, '0')}`,
    word: p.word,
    definition: p.definition,
    ease: DEFAULT_EASE,
    intervalDays: 0,
    reps: 0,
    dueOn: today,
  }));
}
