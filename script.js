document.addEventListener('DOMContentLoaded', () => {

    // --- 0. Mobile Hamburger Menu ---
    const hamburgerBtn = document.getElementById('hamburger-btn');
    const mobileNav = document.getElementById('mobile-nav');

    const closeMobileNav = () => {
        hamburgerBtn.classList.remove('open');
        hamburgerBtn.setAttribute('aria-expanded', 'false');
        mobileNav.classList.remove('open');
        document.body.style.overflow = '';
    };

    if (hamburgerBtn && mobileNav) {
        hamburgerBtn.addEventListener('click', () => {
            const isOpen = hamburgerBtn.classList.toggle('open');
            hamburgerBtn.setAttribute('aria-expanded', isOpen);
            mobileNav.classList.toggle('open', isOpen);
            document.body.style.overflow = isOpen ? 'hidden' : '';
        });

        // Close menu when a nav link is clicked
        mobileNav.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', closeMobileNav);
        });

        // Close on backdrop click (click outside links)
        mobileNav.addEventListener('click', (e) => {
            if (e.target === mobileNav) closeMobileNav();
        });
    }

    // --- Navbar scroll shadow ---
    const navbar = document.getElementById('main-nav');
    window.addEventListener('scroll', () => {
        if (window.scrollY > 40) {
            navbar.style.boxShadow = '0 4px 24px rgba(0,0,0,0.08)';
        } else {
            navbar.style.boxShadow = 'none';
        }
    }, { passive: true });

    // --- 1. Animation Observers ---
    const faders = document.querySelectorAll('.fade-in');
    const appearOptions = { threshold: 0.15, rootMargin: "0px 0px -50px 0px" };

    const appearOnScroll = new IntersectionObserver(function (entries, observer) {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('appear');
                observer.unobserve(entry.target);
            }
        });
    }, appearOptions);

    faders.forEach(fader => appearOnScroll.observe(fader));

    // --- 2. Interactive Engine State ---
    const state = {
        goal: null, // 'muscle', 'lean', 'weightloss', 'cardio'
        dietType: 'non-veg' // 'veg' or 'non-veg'
    };

    // View Elements
    const viewGoalSelection = document.getElementById('view-goal-selection');
    const viewRoutine = document.getElementById('view-routine');
    const viewNutrition = document.getElementById('view-nutrition');

    const switchView = (hideView, showView) => {
        hideView.classList.remove('active-view');
        hideView.classList.add('hidden-view');

        setTimeout(() => {
            showView.classList.remove('hidden-view');
            showView.classList.add('active-view');
            // Trigger animations in new view
            showView.querySelectorAll('.fade-in').forEach(el => el.classList.add('appear'));
        }, 300); // Wait for fade out
    };

    // --- 3. Routine Data Logic ---
    const routineData = {
        muscle: {
            title: "Mass & Muscle: 4-Day Split",
            workouts: [
                { day: "Day 1", name: "Upper Body Power", body: "Chest & Back focus for structural width.", exercises: ["Bench Press 4x6", "Weighted Pull-ups 4x8", "Barbell Rows 3x10", "Overhead Press 3x8"] },
                { day: "Day 2", name: "Lower Body Strength", body: "Quad and Hamstring density.", exercises: ["Squats 4x6", "Romanian Deadlifts 3x10", "Leg Press 3x12", "Calf Raises 4x15"] },
                { day: "Day 3", name: "Push Hypertrophy", body: "Shoulders, Chest, Triceps volume.", exercises: ["Incline DB Press 3x10", "Lateral Raises 4x15", "Tricep Pushdowns 3x12"] },
                { day: "Day 4", name: "Pull Hypertrophy", body: "Back, Biceps, Rear Delts volume.", exercises: ["Lat Pulldowns 3x12", "Face Pulls 4x15", "Hammer Curls 3x12"] }
            ]
        },
        lean: {
            title: "Lean Physique: Upper/Lower Split",
            workouts: [
                { day: "Day 1", name: "Upper Strength", body: "Heavy compounds to retain muscle.", exercises: ["Incline Press 3x8", "Pull-ups 3x8", "Overhead Press 3x10"] },
                { day: "Day 2", name: "Lower Strength", body: "Heavy leg compounds.", exercises: ["Squats 3x8", "Deadlifts 3x5", "Leg Curls 3x12"] },
                { day: "Day 3", name: "Upper Hypertrophy + HIIT", body: "Pump work & conditioning.", exercises: ["DB Bench 3x12", "Seated Rows 3x12", "15min Sprint Intervals"] },
                { day: "Day 4", name: "Lower Hypertrophy + Core", body: "Leg pump & abs.", exercises: ["Leg Press 3x15", "Lunges 3x12/leg", "Hanging Leg Raises 3x15"] }
            ]
        },
        weightloss: {
            title: "Weight Loss: Full Body & Active Recovery",
            workouts: [
                { day: "Day 1", name: "Full Body Circuit A", body: "High heart rate resistance training.", exercises: ["Goblet Squats 3x15", "Push-ups 3xAMRAP", "DB Rows 3x15"] },
                { day: "Day 2", name: "Steady State Cardio", body: "Zone 2 Fat Burning.", exercises: ["45 Min Brisk Walk or Cycling", "Mobility Routine (10m)"] },
                { day: "Day 3", name: "Full Body Circuit B", body: "Metabolic conditioning.", exercises: ["DB Deadlifts 3x15", "DB Overhead Press 3x15", "Plank 3x60s"] },
                { day: "Day 4", name: "HIIT Session", body: "Maximum calorie expenditure.", exercises: ["Kettlebell Swings 5x20", "Burpees 5x10", "Jump Rope 5x60s"] }
            ]
        },
        cardio: {
            title: "Athletic & Cardio: Endurance Focus",
            workouts: [
                { day: "Day 1", name: "Long Run", body: "Aerobic base building.", exercises: ["5k - 10k Run (Zone 2)", "Core Work: Planks & Russian Twists"] },
                { day: "Day 2", name: "Speed Intervals", body: "Lactate threshold improvement.", exercises: ["Warmup 10m", "400m Sprints x 6", "Cooldown 10m"] },
                { day: "Day 3", name: "Functional Strength", body: "Injury prevention.", exercises: ["Box Jumps 3x8", "Bulgarian Split Squats 3x10", "Pull-ups 3x10"] },
                { day: "Day 4", name: "Cross-Training", body: "Swimming, Cycling, or Rowing.", exercises: ["45 Min Moderate Intensity", "Yoga/Stretching 15m"] }
            ]
        }
    };

    const renderRoutineCards = (goalKey) => {
        const container = document.getElementById('routine-container');
        document.getElementById('routine-title').textContent = routineData[goalKey].title;
        container.innerHTML = '';

        routineData[goalKey].workouts.forEach((workout, index) => {
            const exerciseHTML = workout.exercises.map(ex => {
                const parts = ex.split(' ');
                const sets = parts.pop();
                return `<li>${parts.join(' ')} <span class="sets">${sets}</span></li>`;
            }).join('');

            const card = document.createElement('div');
            card.className = `routine-card fade-in appear`;
            card.style.transitionDelay = `${index * 100}ms`;
            card.innerHTML = `
                <div class="card-glow"></div>
                <h3>${workout.day}: ${workout.name}</h3>
                <p>${workout.body}</p>
                <ul class="exercise-list">
                    ${exerciseHTML}
                </ul>
            `;
            container.appendChild(card);
        });
    };

    // Goal Buttons Event Listeners
    document.querySelectorAll('.goal-card').forEach(btn => {
        btn.addEventListener('click', () => {
            state.goal = btn.getAttribute('data-goal');
            renderRoutineCards(state.goal);
            switchView(viewGoalSelection, viewRoutine);
            // Smooth scroll to top of section
            document.getElementById('explore-app').scrollIntoView({ behavior: 'smooth' });
        });
    });

    document.getElementById('back-to-goals').addEventListener('click', () => switchView(viewRoutine, viewGoalSelection));
    document.getElementById('proceed-to-diet').addEventListener('click', () => {
        switchView(viewRoutine, viewNutrition);
        document.getElementById('explore-app').scrollIntoView({ behavior: 'smooth' });
    });
    document.getElementById('back-to-routine').addEventListener('click', () => switchView(viewNutrition, viewRoutine));

    // --- 4. Nutrition Engine & Calorie Calculator ---
    const dietToggle = document.getElementById('diet-toggle');
    const dietLabel = document.getElementById('diet-label');

    dietToggle.addEventListener('change', (e) => {
        state.dietType = e.target.checked ? 'veg' : 'non-veg';
        dietLabel.textContent = e.target.checked ? 'Vegetarian' : 'Non-Vegetarian';
        dietLabel.style.color = e.target.checked ? '#16a34a' : 'var(--electric-blue)';

        // Regenerate meal plan if form was already submitted
        if (document.getElementById('target-cals').textContent !== '---') {
            generateMealPlan(parseInt(document.getElementById('target-cals').textContent), parseInt(document.getElementById('target-protein').textContent));
        }
    });

    const calorieForm = document.getElementById('calorie-form');
    calorieForm.addEventListener('submit', (e) => {
        e.preventDefault();

        const age = parseFloat(document.getElementById('calc-age').value);
        const gender = document.getElementById('calc-gender').value;
        const weight = parseFloat(document.getElementById('calc-weight').value);
        const height = parseFloat(document.getElementById('calc-height').value);
        const activity = parseFloat(document.getElementById('calc-activity').value);

        // Mifflin-St Jeor Equation
        // Men: (10 × weight in kg) + (6.25 × height in cm) - (5 × age in years) + 5
        // Women: (10 × weight in kg) + (6.25 × height in cm) - (5 × age in years) - 161
        let bmr = (10 * weight) + (6.25 * height) - (5 * age);
        bmr += gender === 'male' ? 5 : -161;

        const tdee = bmr * activity;

        // Goal Modifiers
        let targetCals = tdee;
        if (state.goal === 'muscle') targetCals += 300; // Surplus
        else if (state.goal === 'lean') targetCals -= 200; // Slight Deficit
        else if (state.goal === 'weightloss') targetCals -= 500; // Aggressive Deficit
        // Cardio = Maintenance (tdee)

        // Protein Target = roughly 2g per kg of bodyweight
        let targetProtein = weight * 2.2;

        document.getElementById('target-cals').textContent = Math.round(targetCals);
        document.getElementById('target-protein').textContent = Math.round(targetProtein);

        generateMealPlan(targetCals, targetProtein);

        // Scroll to dashboard on mobile
        if (window.innerWidth < 900) {
            document.querySelector('.dashboard-panel').scrollIntoView({ behavior: 'smooth' });
        }
    });

    const mealDatabase = {
        'non-veg': [
            { time: "Breakfast", title: "Egg Whites & Oats", macros: "45g Protein | 60g Carbs | 10g Fat" },
            { time: "Lunch", title: "Grilled Chicken Breast & Quinoa", macros: "50g Protein | 55g Carbs | 12g Fat" },
            { time: "Pre-Workout", title: "Whey Protein & Rice Cakes", macros: "25g Protein | 30g Carbs | 2g Fat" },
            { time: "Dinner", title: "Lean Steak & Sweet Potato", macros: "40g Protein | 45g Carbs | 18g Fat" }
        ],
        'veg': [
            { time: "Breakfast", title: "Protein Smoothie Bowl (Soy Milk + Seeds)", macros: "30g Protein | 50g Carbs | 15g Fat" },
            { time: "Lunch", title: "Tempeh & Lentil Salad", macros: "40g Protein | 55g Carbs | 18g Fat" },
            { time: "Pre-Workout", title: "Plant Protein Shake & Banana", macros: "25g Protein | 30g Carbs | 3g Fat" },
            { time: "Dinner", title: "Tofu Stir-fry with Soba Noodles", macros: "35g Protein | 60g Carbs | 14g Fat" }
        ]
    };

    const generateMealPlan = (calories, protein) => {
        const container = document.getElementById('meal-plan-container');
        container.innerHTML = '';

        const meals = mealDatabase[state.dietType];

        meals.forEach((meal, index) => {
            const card = document.createElement('div');
            card.className = 'meal-card';

            // Adjust colors slightly for Veg
            if (state.dietType === 'veg') card.style.borderLeftColor = '#16a34a';

            card.innerHTML = `
                <div class="meal-time" ${state.dietType === 'veg' ? 'style="color:#16a34a;"' : ''}>${meal.time}</div>
                <div class="meal-title">${meal.title}</div>
                <div class="meal-macros">${meal.macros}</div>
            `;
            container.appendChild(card);

            // Stagger animation
            setTimeout(() => {
                card.classList.add('animate-in');
            }, 100 * (index + 1));
        });
    };

    // --- 5. Magnetic Button Effect (Utility) ---
    const magneticBtn = document.querySelector('.primary-btn');
    if (magneticBtn) {
        magneticBtn.addEventListener('mousemove', (e) => {
            const rect = magneticBtn.getBoundingClientRect();
            const x = e.clientX - rect.left - rect.width / 2;
            const y = e.clientY - rect.top - rect.height / 2;
            magneticBtn.style.transform = `translate(${x * 0.2}px, ${y * 0.2}px)`;
        });

        magneticBtn.addEventListener('mouseleave', () => {
            magneticBtn.style.transform = 'translate(0px, 0px) translateY(-4px)';
            setTimeout(() => {
                if (!magneticBtn.matches(':hover')) magneticBtn.style.transform = '';
            }, 400);
        });
    }

    // Redirect Form Demo
    const form = document.querySelector('.contact-form');
    if (form) {
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            const btn = document.getElementById('submit-btn');
            const originalText = btn.textContent;
            btn.textContent = 'Joined Successfully!';
            btn.style.backgroundColor = 'var(--electric-blue)';
            btn.style.color = 'var(--bg-dark)';
            setTimeout(() => {
                btn.textContent = originalText;
                btn.style.backgroundColor = 'transparent';
                btn.style.color = 'var(--electric-blue)';
                form.reset();
            }, 3000);
        });
    }
});
