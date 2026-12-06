/**
 * 150 original aviation-information questions written from general aviation knowledge.
 * Not copied from any test-prep source. Format per line:
 * topic|question|correct answer|wrong 1|wrong 2|wrong 3|explanation
 */
const RAW = `
aero|Which force acts opposite to thrust?|Drag|Lift|Weight|Torque|Drag resists the airplane's motion through the air, opposing thrust.
aero|Which force acts opposite to lift?|Weight|Drag|Thrust|Centripetal force|Weight pulls toward the center of the earth, opposing lift.
aero|In steady, unaccelerated level flight, how does lift compare with weight?|Lift equals weight|Lift is greater than weight|Lift is less than weight|Lift equals thrust|With no vertical acceleration the vertical forces must balance.
aero|What is the angle of attack?|The angle between the wing's chord line and the relative wind|The angle between the wing and the fuselage|The angle between the nose and the horizon|The angle between the wing and the ground|Angle of attack is measured between the chord line and the oncoming airflow, not the horizon.
aero|A wing stalls when it exceeds its critical...|Angle of attack|Airspeed|Altitude|Bank angle|A stall happens at the critical angle of attack, at any airspeed or attitude.
aero|Increasing airspeed while holding altitude in level flight generally requires the angle of attack to...|Decrease|Increase|Stay exactly the same|Reverse to negative|More speed makes more lift at a given angle, so the angle must come down to keep lift equal to weight.
aero|What happens to stall speed as load factor increases?|It increases|It decreases|It stays the same|It drops to zero|Stall speed rises with the square root of load factor, so steep turns raise it.
aero|In a level 60-degree bank turn, the load factor is about...|2 G|1 G|1.4 G|4 G|Load factor equals 1 / cos(bank); cos 60° is 0.5, so 2 G.
aero|Flaps mainly allow an airplane to...|Fly slower and descend more steeply without gaining speed|Climb faster at cruise|Increase top speed|Reduce weight|Flaps add lift and drag, allowing slower approach speeds and steeper descents.
aero|Induced drag is greatest at...|Low airspeed|High airspeed|Cruise airspeed only|Zero angle of attack|Induced drag comes from making lift; it is highest at high angles of attack and low speed.
aero|Parasite drag increases as airspeed...|Increases|Decreases|Stays constant|Reaches stall speed|Parasite drag grows roughly with the square of airspeed.
aero|What is ground effect?|Reduced induced drag when flying within about one wingspan of the surface|Extra drag caused by runway friction|A downdraft near the ground|Turbulence from buildings|Close to the ground the wingtip vortices are weakened, lowering induced drag.
aero|Wingtip vortices are strongest behind an aircraft that is...|Heavy, clean and slow|Light, dirty and fast|Light and climbing fast|Taxiing|Vortex strength depends on lift generated, which is greatest heavy, clean and slow.
aero|Bernoulli's principle states that as air speeds up, its pressure...|Decreases|Increases|Stays the same|Doubles|Faster-moving air has lower static pressure, which contributes to lift.
aero|Which change makes air LESS dense?|Higher temperature|Lower altitude|Higher pressure|Colder air|Warm air, high altitude and high humidity all lower air density.
aero|High density altitude causes an airplane to...|Need a longer takeoff roll and climb slower|Take off in a shorter distance|Climb faster|Burn no fuel|Thin air reduces engine power, propeller efficiency and lift.
aero|An airplane's center of gravity too far aft makes it...|Less stable and harder to recover from a stall|More stable|Heavier on the nose|Impossible to take off|An aft CG reduces longitudinal stability and can make stall recovery difficult.
aero|An airplane with the CG too far forward will...|Need more tail-down force and a higher stall speed|Be unstable in pitch|Stall at a lower speed|Cruise faster|The tail must push down harder, effectively adding weight and raising stall speed.
aero|What is the purpose of washout (wing twist)?|Make the wing root stall before the tips|Increase top speed|Store fuel|Reduce weight|Lower angle at the tips keeps the ailerons effective as the root stalls first.
aero|Adverse yaw is caused by...|Higher induced drag on the wing with the down aileron|Engine torque|The rudder trim tab|Fuel imbalance|The rising wing makes more lift and more induced drag, yawing the nose away from the turn.
aero|Which maneuver is designed to show an aircraft's stall behavior safely at altitude?|Power-off stall practice|Steep spiral|Short-field landing|Crosswind taxi|Stall practice teaches recognition and recovery with plenty of altitude.
aero|A spin requires the airplane to be...|Stalled and yawing|Fast and level|Climbing at full power only|Inverted|A spin is an aggravated stall with autorotation, which needs both a stall and yaw.
aero|In a turn, the horizontal component of lift provides...|The force that turns the airplane|Extra thrust|The weight|Drag|Tilting the lift vector creates a sideways component that pulls the airplane around the turn.
aero|The best angle-of-climb speed (Vx) gives the most...|Altitude in the shortest horizontal distance|Altitude in the shortest time|Range|Fuel economy|Vx clears obstacles; Vy gives the most altitude per unit time.
aero|The best rate-of-climb speed (Vy) gives the most...|Altitude per unit of time|Altitude per unit of distance|Top speed|Glide distance|Vy maximizes feet per minute.
aero|Maximum glide distance is achieved at...|The best glide speed (best lift-to-drag ratio)|The highest possible speed|Just above stall speed|Any speed|Best glide is the speed of maximum L/D.
aero|Load factor is defined as...|Lift divided by weight|Weight divided by drag|Thrust divided by weight|Lift times drag|Load factor (in G) is the ratio of lift to weight.
aero|Why does a heavier airplane have a higher stall speed?|It needs more lift, so it reaches the critical angle at a higher speed|Its engine is weaker|Its wings are smaller|It has more drag only|More weight needs more lift; at any speed it is closer to the critical angle.
aero|Dihedral (wings angled upward) mainly adds...|Lateral (roll) stability|Pitch stability|Top speed|Engine cooling|Dihedral helps a wing that drops to return to level.
aero|What does the horizontal stabilizer mainly provide?|Pitch stability|Roll control|Yaw control|Lift for takeoff|The horizontal tail stabilizes the aircraft about the lateral axis.
controls|Moving the control stick or yoke left primarily moves the...|Ailerons, rolling the aircraft left|Rudder, yawing left|Elevator, pitching down|Flaps, extending them|Lateral stick input deflects the ailerons to roll the aircraft.
controls|Pulling back on the stick moves the elevator to...|Raise the nose|Lower the nose|Roll right|Yaw left|Back pressure deflects the elevator up, forcing the tail down and the nose up.
controls|The rudder controls rotation about which axis?|Vertical axis (yaw)|Lateral axis (pitch)|Longitudinal axis (roll)|No axis|The rudder yaws the aircraft about its vertical axis.
controls|The ailerons control rotation about which axis?|Longitudinal axis (roll)|Vertical axis (yaw)|Lateral axis (pitch)|The propeller axis|Ailerons roll the aircraft about the nose-to-tail axis.
controls|A trim tab is used to...|Relieve control pressure the pilot would otherwise hold|Increase top speed|Lower the landing gear|Control engine power|Trim holds the control surface where you want it so you don't fight the stick.
controls|What is a stabilator?|A one-piece horizontal tail that moves as a whole|A fixed vertical fin|A wing flap|A type of aileron|A stabilator replaces a separate stabilizer and elevator with one moving surface.
controls|Spoilers on a wing are used to...|Reduce lift and increase drag|Increase lift for takeoff|Steer the nosewheel|Cool the engine|Spoilers disrupt airflow to dump lift and add drag.
controls|To make a coordinated turn to the right, a pilot uses...|Right aileron with right rudder|Right aileron with left rudder|Only left rudder|Only forward stick|Rudder in the same direction counters adverse yaw.
controls|The slip-skid indicator ball is centered when the turn is...|Coordinated|Slipping|Skidding|Inverted|A centered ball means the forces are balanced and the turn is coordinated.
controls|If the ball is deflected to the right in a turn, the pilot should apply...|Right rudder|Left rudder|More left aileron|Less power|"Step on the ball": press the rudder on the side the ball has moved to.
controls|A canard is a...|Small wing ahead of the main wing|Rear fuel tank|Landing gear door|Type of propeller|Canards are foreplanes used for pitch control or extra lift.
controls|What do slats on a wing's leading edge do?|Delay the stall to a higher angle of attack|Increase cruise speed|Steer on the ground|Hold fuel|Slats energize the airflow over the wing so it can fly at higher angles.
controls|An elevon combines the functions of...|Elevator and ailerons|Rudder and flaps|Flaps and spoilers|Throttle and mixture|Tailless and delta-wing aircraft often use elevons for both pitch and roll.
controls|Fly-by-wire means the pilot's inputs are...|Sent electronically to computers that move the control surfaces|Sent through steel cables only|Ignored above 10,000 feet|Made by voice command|Fly-by-wire replaces mechanical linkages with electronic signals and flight computers.
controls|Thrust vectoring lets a jet...|Point its exhaust to help control pitch or yaw|Carry more fuel|Fly without wings|Land vertically on any aircraft|Vectored nozzles direct thrust to add control authority, especially at low speeds.
instruments|Which instrument shows the aircraft's pitch and bank relative to the horizon?|Attitude indicator|Altimeter|Airspeed indicator|Magnetic compass|The attitude indicator uses a gyro to display an artificial horizon.
instruments|The altimeter measures altitude using...|Static air pressure|Radar only|GPS only|Engine RPM|A standard altimeter is an aneroid barometer reading static pressure.
instruments|The airspeed indicator compares...|Pitot (ram) pressure with static pressure|Static pressure with cabin pressure|Engine power with drag|Two gyroscopes|The difference between ram and static pressure gives indicated airspeed.
instruments|If the pitot tube becomes blocked but the drain hole stays open, the airspeed indicator will read...|Zero|Too high|Normal|It will spin in circles|Air pressure in the line bleeds out the drain, so the reading drops to zero.
instruments|Which instruments use the static system?|Altimeter, vertical speed indicator and airspeed indicator|Attitude indicator only|Heading indicator only|Tachometer and fuel gauge|All three pitot-static instruments rely on the static port.
instruments|The heading indicator must be periodically aligned with the...|Magnetic compass|Altimeter|Airspeed indicator|Clock|Gyroscopic precession causes drift, so it is reset to the compass.
instruments|What does the vertical speed indicator show?|Rate of climb or descent|Airspeed|Bank angle|Heading|The VSI shows feet per minute up or down.
instruments|The turn coordinator shows...|Rate of roll and rate of turn|Heading in degrees|Pitch attitude only|Altitude|Its tilting airplane symbol shows roll rate and then turn rate.
instruments|A standard-rate turn is...|3 degrees per second|1 degree per second|10 degrees per second|30 degrees per second|At standard rate, a full 360° turn takes two minutes.
instruments|When flying from high pressure to low pressure without resetting the altimeter, the airplane will be...|Lower than indicated|Higher than indicated|Exactly as indicated|Faster than indicated|"High to low, look out below": the altimeter reads too high.
instruments|What is the "six-pack"?|The six basic flight instruments|Six engine gauges|A six-cylinder engine|Six radios|Airspeed, attitude, altimeter, turn coordinator, heading and VSI.
instruments|The magnetic compass is most reliable during...|Straight, level, unaccelerated flight|Steep turns|Rapid acceleration|Climbing turns|Turning and acceleration errors make the compass unreliable when maneuvering.
instruments|A head-up display (HUD) shows flight data...|Projected in the pilot's line of sight through the windscreen|Only on a paper card|Only on the ground|Through the radio|A HUD lets the pilot see key data without looking down.
instruments|Which instrument directly displays engine speed in a piston airplane?|Tachometer|Altimeter|Attitude indicator|VSI|The tachometer shows RPM.
instruments|An AOA indicator shows...|The wing's angle of attack|Altitude above ground|Heading|Outside temperature|An angle-of-attack gauge shows how close the wing is to stalling.
instruments|In a glass cockpit, the primary flight display (PFD) typically combines...|Attitude, airspeed, altitude and heading on one screen|Engine data only|Weather radar only|Checklists only|The PFD integrates the basic flight instruments.
instruments|Indicated airspeed corrected for instrument and position error is...|Calibrated airspeed|True airspeed|Ground speed|Mach number|CAS removes installation and instrument errors from IAS.
instruments|True airspeed is...|The actual speed through the air mass|Speed over the ground|Always equal to indicated airspeed|Speed in a dive only|TAS corrects for air density; it is higher than IAS at altitude.
instruments|Ground speed equals true airspeed adjusted for...|Wind|Temperature only|Altitude only|Engine power|A headwind lowers ground speed and a tailwind raises it.
instruments|What is Mach 1?|The speed of sound in the surrounding air|1,000 miles per hour everywhere|The speed of light|Stall speed|The speed of sound varies with temperature, so Mach 1 changes with altitude.
airspace|Which airspace class surrounds the busiest airports in the U.S.?|Class B|Class D|Class E|Class G|Class B surrounds the nation's busiest airports.
airspace|Class A airspace in the U.S. begins at...|18,000 feet MSL|10,000 feet MSL|1,200 feet AGL|Flight level 600|Class A runs from 18,000 ft MSL up to FL600 and requires IFR.
airspace|Uncontrolled airspace is designated as...|Class G|Class A|Class B|Class C|Class G is airspace where ATC does not provide control.
airspace|Before entering Class B airspace, a pilot must...|Receive an explicit clearance from ATC|Simply turn on the landing light|Climb above 18,000 ft|Contact a flight school|Class B requires a specific clearance to enter.
airspace|Class D airspace usually surrounds...|Airports with an operating control tower|The busiest airports only|Military bases only|Areas above 18,000 ft|Class D is the typical towered-airport airspace.
airspace|A restricted area on a chart indicates...|Hazards such as artillery firing that limit flight|A wildlife refuge only|An airport|A free-flight zone|Restricted areas contain unusual, often invisible hazards.
airspace|A Military Operations Area (MOA) exists to...|Separate military training from IFR traffic|Ban all civil flights|Store aircraft|Mark national parks|VFR pilots may enter MOAs but should use caution and check status.
airspace|A Temporary Flight Restriction (TFR) is published to...|Restrict flight in an area for a set period|Sell airspace|Mark a permanent runway|List radio frequencies|TFRs cover events like VIP movements, disasters and stadium events.
airspace|The standard VFR cruising altitudes above 3,000 ft AGL for a magnetic course of 0–179° are...|Odd thousands plus 500 ft|Even thousands plus 500 ft|Any altitude|Even thousands only|East-bound VFR flights use odd thousands plus 500 ft.
airspace|A transponder code of 7700 means...|Emergency|Radio failure|Hijacking|Normal VFR|7700 is the general emergency code.
airspace|A transponder code of 7600 means...|Lost communications|Emergency|Hijacking|VFR at night|7600 signals radio failure.
airspace|The standard VFR squawk code in the U.S. is...|1200|7700|7500|0000|1200 is the default VFR code.
airspace|Mode C on a transponder adds...|Altitude reporting|Color display|GPS position only|Voice transmission|Mode C sends pressure altitude to ATC radar.
airspace|ADS-B Out broadcasts an aircraft's...|GPS position, altitude and velocity|Weather radar images|Fuel quantity|Cabin temperature|ADS-B Out lets ATC and other aircraft see you.
weather|What does a METAR report?|Current surface weather at an airport|A 24-hour forecast|Winds aloft only|Turbulence reports from pilots|A METAR is a routine observation of current conditions.
weather|What does a TAF provide?|A forecast for the area around an airport|Current radar|A pilot report|A NOTAM|Terminal Aerodrome Forecasts typically cover 24 to 30 hours.
weather|A PIREP is...|A pilot weather report|A pilot's flight plan|A maintenance record|A radio frequency list|PIREPs describe conditions pilots actually encountered.
weather|Fog is most likely when the temperature-dew point spread is...|Small (close together)|Very large|Exactly 30 degrees|Negative 40|When temperature nears the dew point, moisture condenses into fog or clouds.
weather|Thunderstorms need three ingredients:|Moisture, unstable air and a lifting force|Dry air, stable air and wind|Snow, ice and sun|Only high pressure|Without all three, thunderstorms don't form.
weather|The mature stage of a thunderstorm is marked by...|Both updrafts and downdrafts with precipitation|Only updrafts|Only clear skies|Dissipating clouds|Precipitation begins and downdrafts develop alongside updrafts.
weather|Structural icing requires...|Visible moisture and temperatures at or below freezing|Dry air only|Temperatures above 50°F|Clear skies|Supercooled water freezes on contact with the airframe.
weather|Which type of ice forms from large supercooled droplets and spreads back over the wing?|Clear ice|Rime ice|Frost|Hail|Clear ice is dense and hard to remove.
weather|Wind shear is...|A sudden change in wind speed or direction over a short distance|A steady crosswind|Calm air|A cloud type|Wind shear can cause rapid airspeed and altitude changes, especially near the ground.
weather|A microburst is dangerous on approach because it first causes...|A headwind increase, then a strong downdraft and tailwind|Steady calm air|Only light rain|Clear skies|The initial performance gain is followed by a sharp loss of lift.
weather|Cold fronts typically bring...|Narrow bands of showers and thunderstorms|Long periods of drizzle only|No weather|Warmer air behind them|Cold fronts move fast and lift air sharply.
weather|Warm fronts typically bring...|Widespread stratus clouds and steady precipitation|Sudden severe thunderstorms only|Clear skies|Hail only|Warm air rides gently up over cold air, forming layered clouds.
weather|In the Northern Hemisphere, wind circulates around a low-pressure system...|Counterclockwise|Clockwise|Straight north|Not at all|Lows spin counterclockwise and highs clockwise in the Northern Hemisphere.
weather|The standard temperature at sea level is...|15°C (59°F)|0°C (32°F)|25°C (77°F)|−15°C|The standard atmosphere uses 15°C and 29.92 inHg at sea level.
weather|Standard sea-level pressure is...|29.92 inches of mercury|30.92 inches of mercury|14.7 inches of mercury|1,000 inches of mercury|29.92 inHg equals 1013.25 hPa.
weather|The standard temperature lapse rate is about...|2°C per 1,000 feet|10°C per 1,000 feet|0.5°C per 1,000 feet|No change with altitude|Temperature drops roughly 2°C per thousand feet in the standard atmosphere.
weather|Cumulonimbus clouds are associated with...|Thunderstorms|Clear weather|Only light fog|Frost|Cb clouds produce lightning, hail, turbulence and wind shear.
weather|Clear air turbulence is often found near...|The jet stream|Ground fog|Calm lakes|Airports at night|Strong wind shear around the jet stream causes turbulence without clouds.
weather|Mountain wave turbulence forms when...|Strong winds blow across a mountain ridge|Air is calm in valleys|It rains on a mountain|Snow melts|Stable air flowing over ridges creates waves and rotors downwind.
weather|VFR flight requires weather that is...|At or above visual minimums of visibility and cloud clearance|Instrument conditions only|Always overcast|Thunderstorm free only|VFR depends on meeting visibility and cloud-distance minimums.
airport|Runway 27 is aligned closest to a magnetic heading of...|270°|027°|027 miles|360°|Runway numbers are the magnetic heading divided by 10 and rounded.
airport|The opposite end of runway 09 is runway...|27|09R|18|36|Opposite ends differ by 180°, so 09 pairs with 27.
airport|What do runway hold-short markings look like?|Two solid and two dashed yellow lines|A single white line|A red X|Green lights|Stop on the solid-line side until cleared to cross or enter.
airport|A displaced threshold may be used for...|Takeoff and rollout, but not landing|Parking aircraft|Landing only|Nothing at all|The area before a displaced threshold can be used for takeoff and landing rollout.
airport|A large yellow X on a runway means...|The runway is closed|Land with caution|Helicopter pad|Taxiway only|A closed runway is marked with Xs.
airport|Taxiway centerlines are painted...|Yellow|White|Red|Blue|Taxiway markings are yellow; runway markings are white.
airport|Taxiway edge lights are...|Blue|Green|White|Red|Blue edge lights mark taxiways.
airport|Runway edge lights are normally...|White|Blue|Green|Purple|White runway edge lights; the last 2,000 ft may show yellow on instrument runways.
airport|A VASI showing red over white means the aircraft is...|On glide path|Too high|Too low|Off the runway|"Red over white, you're all right."
airport|On a PAPI, four red lights mean the aircraft is...|Well below the glide path|On the glide path|Well above the glide path|Cleared to land|All red means too low; all white means too high.
airport|A rotating beacon flashing white and green identifies a...|Lighted civilian land airport|Military airport|Heliport|Seaplane base|Military airports show two white flashes between green.
airport|A segmented circle at an airport shows...|Traffic pattern direction and wind information|Fuel prices|Parking areas|The control tower frequency|It often holds the wind indicator and pattern indicators.
airport|The standard traffic pattern turns are made to the...|Left|Right|Either side always|Center|Unless marked otherwise, patterns use left turns.
airport|The traffic pattern leg flown parallel to the runway in the direction of landing is the...|Upwind leg|Downwind leg|Base leg|Crosswind leg|Upwind runs in the landing direction; downwind runs opposite.
airport|The leg flown perpendicular to the runway just before final approach is the...|Base leg|Downwind leg|Upwind leg|Departure leg|Base connects downwind to final.
airport|A steady green light gun signal to an aircraft in flight means...|Cleared to land|Return for landing|Do not land|Taxi clear|Steady green in flight means cleared to land.
airport|A steady red light gun signal to an aircraft in flight means...|Give way to other aircraft and continue circling|Cleared to land|Land at once|Exercise extreme caution only|Steady red in flight means give way and keep circling.
airport|An ILS provides...|Lateral and vertical guidance to a runway|Only weather|Only fuel data|Taxi routes|The localizer gives left-right guidance and the glideslope gives vertical guidance.
airport|ATIS broadcasts...|Recorded airport information such as weather and active runway|Emergency calls only|Air traffic between airports|Music|Pilots listen to ATIS before contacting the tower or ground.
airport|Before taxiing at a towered airport, a pilot normally contacts...|Ground control|Approach control|Center|Flight service only|Ground control issues taxi clearances on the airport surface.
jet|A turbofan engine produces most of its thrust from...|Air moved by the large fan that bypasses the core|Burning fuel in the exhaust only|A propeller gearbox|Electric motors|High-bypass turbofans move large amounts of air around the core.
jet|An afterburner increases thrust by...|Injecting fuel into the exhaust stream and burning it|Adding a larger propeller|Reducing fuel flow|Closing the intake|Reheat burns extra fuel behind the turbine for large thrust gains.
jet|The four stages of a jet engine's cycle are...|Intake, compression, combustion, exhaust|Fuel, oil, water, air|Start, idle, cruise, stop|Lift, weight, thrust, drag|Often summarized as "suck, squeeze, bang, blow."
jet|What drives the compressor in a turbojet?|The turbine|The propeller|The landing gear|A battery only|Hot gases spin the turbine, which turns the compressor through a shaft.
jet|Why do jets cruise at high altitude?|Thinner air means less drag and better fuel efficiency|They cannot fly low|Engines produce more thrust in thin air|Radios work only up high|Turbine engines are most efficient in cold, thin air at altitude.
jet|A swept wing helps an aircraft by...|Delaying the effects of shock waves near the speed of sound|Increasing low-speed lift|Reducing weight|Removing the need for a tail|Sweep reduces the effective Mach number over the wing.
jet|Supersonic flight produces...|Shock waves|No drag|Silence|More lift at low speed|Above Mach 1, air cannot move out of the way smoothly, forming shock waves.
jet|A sonic boom is heard on the ground when...|A shock wave from a supersonic aircraft passes over|An engine starts|An aircraft lands|Flaps extend|The pressure change of the shock wave is heard as a boom.
jet|The term "supercruise" means...|Sustained supersonic flight without afterburner|Flying with autopilot|Gliding with engines off|Cruise at low altitude|Supercruise allows supersonic speed at much lower fuel burn.
jet|A Pitot-static system in a jet may also provide data for...|Mach number|Fuel quantity|Hydraulic pressure|Oxygen supply|Air data computers use pressures to calculate Mach.
jet|Turbine engines are rated by thrust in...|Pounds of force|Horsepower only|RPM only|Gallons|Jet engines are compared by thrust, measured in pounds or kilonewtons.
jet|Compressor stall in a jet engine is...|A disruption of airflow through the compressor blades|A normal startup sound|An afterburner function|A fuel leak|Blades exceed their angle of attack, causing bangs or flameout.
jet|What is an ejection seat for?|Escaping a disabled aircraft safely|Adjusting seat height|Storing gear|Loading weapons|Ejection seats propel the aircrew clear of the aircraft and deploy a parachute.
jet|Aerial refueling allows aircraft to...|Extend range and time in the air|Land faster|Carry more passengers|Fly without pilots|Tankers transfer fuel in flight.
jet|Stealth aircraft reduce detection mainly through...|Shaping and radar-absorbing materials|Painting the aircraft white|Flying slower|Carrying more fuel|Shape and materials lower the radar cross-section.
helicopter|The main rotor of a helicopter produces...|Lift and thrust|Only drag|Only weight|Only yaw|Tilting the rotor disk gives both lift and directional thrust.
helicopter|The collective control changes...|The pitch of all main rotor blades at once|Only the tail rotor|Only the throttle|The landing gear|Raising the collective increases blade pitch and total lift.
helicopter|The cyclic control...|Tilts the rotor disk to move the helicopter in a direction|Starts the engine|Changes all blade pitch equally|Controls the radio|Cyclic changes blade pitch around the rotation, tilting the disk.
helicopter|The tail rotor counteracts...|Torque from the main rotor|Weight|Lift|Drag|Without it, the fuselage would spin opposite the main rotor.
helicopter|Anti-torque pedals in a helicopter control...|Yaw (heading)|Altitude only|Airspeed only|Engine start|Pedals change tail rotor pitch to turn the nose.
helicopter|Autorotation allows a helicopter to...|Descend and land safely after engine failure|Climb without power|Hover indefinitely|Fly inverted|Upward airflow keeps the rotor turning so the pilot can land.
helicopter|Translational lift occurs when a helicopter...|Gains forward speed and the rotor meets cleaner air|Hovers in ground effect|Lands|Starts up|Above roughly 15–25 knots, rotor efficiency improves noticeably.
helicopter|Dissymmetry of lift happens because...|The advancing blade moves faster through the air than the retreating blade|Both blades are the same speed|The tail rotor stalls|The engine fails|Blade flapping equalizes lift across the disk.
helicopter|Retreating blade stall limits a helicopter's...|Maximum forward speed|Hover height|Fuel capacity|Rotor size|At high speed the retreating blade reaches its critical angle.
helicopter|A tandem-rotor helicopter does not need a tail rotor because...|The two main rotors spin in opposite directions|It has no engine|It flies only forward|It uses jets for steering|Counter-rotating rotors cancel each other's torque.
nav|A line of latitude runs...|East and west, measuring north-south position|North and south|Diagonally|Only along the equator|Latitude lines are parallels that measure distance from the equator.
nav|Lines of longitude meet at the...|Poles|Equator|Prime meridian only|International date line only|Meridians converge at the North and South Poles.
nav|One nautical mile is about...|6,076 feet|5,280 feet|1,000 feet|10,000 feet|A nautical mile equals one minute of latitude.
nav|One knot equals...|One nautical mile per hour|One statute mile per hour|One kilometer per hour|One foot per second|Knots measure speed in nautical miles per hour.
nav|Magnetic variation is the angle between...|True north and magnetic north|Heading and course|Two runways|The wing and the horizon|Variation changes with location and is printed on charts as isogonic lines.
nav|Deviation on a compass is caused by...|Magnetic fields within the aircraft|The earth's rotation|Wind|Temperature|Electronics and metal in the aircraft cause deviation, listed on a compass card.
nav|Dead reckoning navigation uses...|Known heading, speed and time to calculate position|Only GPS|Only landmarks|Radar only|Distance equals speed times time, applied from a known start point.
nav|Pilotage means navigating by...|Visual reference to landmarks|Only instruments|Only GPS|Stars|Pilotage compares what you see with your chart.
nav|A VOR provides...|Radial (bearing) information from a ground station|Altitude data|Weather only|Fuel status|VOR stations transmit 360 radials for navigation.
nav|To correct for a crosswind from the left, the pilot should...|Point the nose slightly left of course|Point the nose slightly right|Fly faster only|Climb|Crabbing into the wind keeps the track over the course.
nav|A sectional chart's scale is commonly...|1:500,000|1:1,000|1:50|1:10,000,000|VFR sectionals use roughly 1:500,000 scale.
nav|The first two letters of most U.S. airport identifiers used internationally begin with...|K|A|U|X|In the contiguous U.S., ICAO codes start with K, such as KIAH.
physio|Hypoxia is...|A lack of enough oxygen in the body's tissues|Too much carbon dioxide only|Dehydration|A type of fatigue from noise|At altitude, lower oxygen pressure can cause hypoxia.
physio|An early symptom of hypoxia can be...|Euphoria or impaired judgment|Improved vision|Better coordination|Increased hearing|Hypoxia is dangerous because it can feel pleasant while judgment declines.
physio|Spatial disorientation is most likely when...|Flying without visual references, such as in clouds|Taxiing in daylight|Parked on the ramp|Flying over clear terrain|Inner-ear signals can mislead pilots without outside references.
physio|The anti-G straining maneuver helps a pilot...|Keep blood in the head under high G|Breathe at altitude|Sleep during flights|Hear the radio|Muscle tensing and controlled breathing raise blood pressure to the brain.
physio|G-LOC means...|G-induced loss of consciousness|Global location|Ground lock|Gear locked|Sustained high positive G can drain blood from the brain and cause blackout.
physio|A G-suit works by...|Inflating around the legs and abdomen to limit blood pooling|Cooling the pilot|Providing oxygen|Blocking noise|Pressure on the lower body keeps blood available to the brain.
physio|"The leans" is a type of...|Spatial disorientation after a gradual roll|Engine problem|Weather report|Landing technique|After a slow roll the inner ear senses level, then a correction feels like a bank.
physio|Carbon monoxide poisoning in small aircraft often comes from...|A leaking exhaust heater system|Fresh air vents|Oxygen masks|The fuel tank|Cabin heat that uses exhaust shrouds can leak CO.
physio|Night vision is best improved by...|Avoiding bright white light and using off-center vision|Staring directly at objects|Using bright cockpit lights|Flying higher without oxygen|Rods in the eye work best in dim light and off-center viewing.
physio|Decompression sickness risk rises when flying soon after...|Scuba diving|Eating|Running|Sleeping|Nitrogen absorbed while diving can form bubbles at altitude.
systems|In a piston engine, the mixture control adjusts...|The fuel-to-air ratio|The propeller pitch only|The flaps|Cabin temperature|Pilots lean the mixture at altitude because the air is thinner.
systems|Carburetor ice is most likely when...|Temperature is cool to warm and humidity is high|It is very hot and dry|Only below −20°C|Only during takeoff|Fuel vaporization cools the carburetor, so ice can form even on mild days.
systems|The first sign of carburetor ice in a fixed-pitch propeller airplane is usually...|A drop in RPM|A rise in RPM|Higher oil pressure|Louder radios|Ice restricts airflow and power, lowering RPM.
systems|Detonation in a piston engine is...|Uncontrolled, explosive burning of the fuel-air mixture|Normal combustion|A spark plug firing|Starter engagement|It can damage the engine and is often caused by too lean a mixture or wrong fuel.
systems|A constant-speed propeller automatically adjusts...|Blade pitch to hold a selected RPM|Engine fuel type|Wing flaps|Landing gear|The governor changes pitch so RPM stays constant.
systems|Magnetos provide...|Spark to the spark plugs independent of the electrical system|Fuel to the engine|Cabin lighting|Radio power|Engines keep running if the battery and alternator fail.
systems|The alternator in a light aircraft...|Charges the battery and powers electrical systems in flight|Spins the propeller|Pumps fuel only|Controls the rudder|Engine-driven alternators supply electrical power.
systems|Avgas 100LL is colored...|Blue|Red|Green|Clear|100LL is dyed blue for identification.
systems|Jet fuel is mainly a type of...|Kerosene|Gasoline|Diesel exhaust|Alcohol only|Jet-A and JP-8 are kerosene-based fuels.
systems|Hydraulic systems in large aircraft are used to...|Move flight controls, landing gear and brakes|Heat the cabin|Store oxygen|Run the radios|Hydraulic fluid transmits force to move heavy components.
systems|An oil pressure gauge reading zero in flight most likely indicates...|A serious engine problem requiring a landing as soon as practical|Normal operation|A full fuel tank|Good weather|Loss of oil pressure can quickly damage the engine.
systems|Why are aircraft pressurized?|To keep cabin altitude low enough for safe breathing|To increase speed|To carry more cargo|To cool the engine|Pressurization lets crews fly high without supplemental oxygen.
`;

export interface AviationQuestion {
  id: string;
  topic: string;
  question: string;
  answer: string;
  wrong: [string, string, string];
  explanation: string;
}

export const AVIATION_BANK: AviationQuestion[] = RAW.trim()
  .split('\n')
  .map((line, i) => {
    const [topic, question, answer, w1, w2, w3, explanation] = line.split('|');
    return {
      id: `av-${String(i + 1).padStart(3, '0')}`,
      topic,
      question,
      answer,
      wrong: [w1, w2, w3],
      explanation,
    };
  });

export const AVIATION_TOPICS: Record<string, string> = {
  aero: 'Aerodynamics',
  controls: 'Flight controls',
  instruments: 'Instruments',
  airspace: 'Airspace',
  weather: 'Weather',
  airport: 'Airports',
  jet: 'Jets',
  helicopter: 'Helicopters',
  nav: 'Navigation',
  physio: 'Human factors',
  systems: 'Systems',
};
