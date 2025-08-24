// Ball Boxes Game using React
const { useState, useEffect } = React;
const { createRoot } = ReactDOM;

// Main App Component
function BallBoxesGame() {
    const [initialValue, setInitialValue] = useState(3);
    const [boxes, setBoxes] = useState({
        A: { violet: 0, orange: 0, green: 0, white: 0 },
        B: { violet: 0, orange: 0, green: 0, white: 0 },
        C: { violet: 0, orange: 0, green: 0, white: 0 },
        D: { violet: 0, orange: 0, green: 0, white: 0 }
    });
    const [actionLog, setActionLog] = useState([]);
    const [gameStarted, setGameStarted] = useState(false);

    // Initialize boxes based on the initial value
    const initializeBoxes = (value) => {
        if (!value || value <= 0) return;
        
        const newBoxes = {
            A: { violet: value, orange: 0, green: 0, white: 0 },      // 1x initial value
            B: { violet: 0, orange: value * 2, green: 0, white: 0 },   // 2x initial value
            C: { violet: 0, orange: 0, green: value * 4, white: 0 },   // 4x initial value
            D: { violet: 0, orange: 0, green: 0, white: value * 8 }    // 8x initial value
        };
        
        setBoxes(newBoxes);
        setGameStarted(true);
        addToLog(`Game initialized with value ${value}. Box A: ${value} violet, Box B: ${value * 2} orange, Box C: ${value * 4} green, Box D: ${value * 8} white.`);
    };

    // Add entry to action log
    const addToLog = (message) => {
        const timestamp = new Date().toLocaleTimeString();
        setActionLog(prev => [{
            message,
            timestamp,
            id: Date.now()
        }, ...prev.slice(0, 9)]); // Keep last 10 entries
    };

    // Get total balls in a box
    const getTotalBalls = (box) => {
        return box.violet + box.orange + box.green + box.white;
    };

    // Choice 1: Double all balls in each box
    const handleChoice1 = () => {
        const newBoxes = {};
        const changes = [];
        
        Object.keys(boxes).forEach(boxKey => {
            const box = boxes[boxKey];
            newBoxes[boxKey] = {
                violet: box.violet * 2,
                orange: box.orange * 2,
                green: box.green * 2,
                white: box.white * 2
            };
            
            const oldTotal = getTotalBalls(box);
            const newTotal = getTotalBalls(newBoxes[boxKey]);
            if (oldTotal > 0) {
                changes.push(`Box ${boxKey}: ${oldTotal} → ${newTotal}`);
            }
        });
        
        setBoxes(newBoxes);
        addToLog(`Choice 1: Doubled all balls. ${changes.join(', ')}`);
    };

    // Choice 2: Empty consecutive boxes and push to last box
    const handleChoice2 = () => {
        const newBoxes = { ...boxes };
        let totalMoved = { violet: 0, orange: 0, green: 0, white: 0 };
        const changes = [];
        
        // Empty boxes A, B, C and add their content to box D
        ['A', 'B', 'C'].forEach(boxKey => {
            const box = newBoxes[boxKey];
            const total = getTotalBalls(box);
            
            if (total > 0) {
                totalMoved.violet += box.violet;
                totalMoved.orange += box.orange;
                totalMoved.green += box.green;
                totalMoved.white += box.white;
                
                changes.push(`Box ${boxKey}: ${total} balls moved`);
                
                // Empty the box
                newBoxes[boxKey] = { violet: 0, orange: 0, green: 0, white: 0 };
            }
        });
        
        // Add all moved balls to box D
        newBoxes.D.violet += totalMoved.violet;
        newBoxes.D.orange += totalMoved.orange;
        newBoxes.D.green += totalMoved.green;
        newBoxes.D.white += totalMoved.white;
        
        const totalMovedCount = Object.values(totalMoved).reduce((a, b) => a + b, 0);
        setBoxes(newBoxes);
        addToLog(`Choice 2: Moved ${totalMovedCount} balls from A,B,C to D. ${changes.join(', ')}`);
    };

    // Choice 3: Push odd numbered boxes (A,C) to even numbered boxes (B,D)
    const handleChoice3 = () => {
        const newBoxes = { ...boxes };
        const changes = [];
        
        // Move Box A to Box B
        const boxATotal = getTotalBalls(newBoxes.A);
        if (boxATotal > 0) {
            newBoxes.B.violet += newBoxes.A.violet;
            newBoxes.B.orange += newBoxes.A.orange;
            newBoxes.B.green += newBoxes.A.green;
            newBoxes.B.white += newBoxes.A.white;
            
            changes.push(`Box A → B: ${boxATotal} balls`);
            newBoxes.A = { violet: 0, orange: 0, green: 0, white: 0 };
        }
        
        // Move Box C to Box D
        const boxCTotal = getTotalBalls(newBoxes.C);
        if (boxCTotal > 0) {
            newBoxes.D.violet += newBoxes.C.violet;
            newBoxes.D.orange += newBoxes.C.orange;
            newBoxes.D.green += newBoxes.C.green;
            newBoxes.D.white += newBoxes.C.white;
            
            changes.push(`Box C → D: ${boxCTotal} balls`);
            newBoxes.C = { violet: 0, orange: 0, green: 0, white: 0 };
        }
        
        setBoxes(newBoxes);
        addToLog(`Choice 3: Moved odd boxes to even boxes. ${changes.join(', ')}`);
    };

    // Reset game
    const resetGame = () => {
        setBoxes({
            A: { violet: 0, orange: 0, green: 0, white: 0 },
            B: { violet: 0, orange: 0, green: 0, white: 0 },
            C: { violet: 0, orange: 0, green: 0, white: 0 },
            D: { violet: 0, orange: 0, green: 0, white: 0 }
        });
        setActionLog([]);
        setGameStarted(false);
        addToLog('Game reset.');
    };

    // Get total count of each color across all boxes
    const getColorSummary = () => {
        const summary = { violet: 0, orange: 0, green: 0, white: 0 };
        
        Object.keys(boxes).forEach(boxKey => {
            const box = boxes[boxKey];
            summary.violet += box.violet;
            summary.orange += box.orange;
            summary.green += box.green;
            summary.white += box.white;
        });
        
        return summary;
    };

    // Render individual balls for visual effect (limited for performance)
    const renderBalls = (count, colorClass) => {
        const maxBalls = Math.min(count, 50); // Limit visual balls for performance
        const balls = [];
        
        for (let i = 0; i < maxBalls; i++) {
            balls.push(
                React.createElement('div', {
                    key: i,
                    className: `ball ${colorClass}`,
                    style: { animationDelay: `${i * 0.02}s` }
                })
            );
        }
        
        return balls;
    };

    // Handle input changes
    const handleInitialValueChange = (e) => {
        const value = parseInt(e.target.value) || 0;
        setInitialValue(value);
    };

    // Start game with current initial value
    const startGame = () => {
        if (initialValue > 0) {
            initializeBoxes(initialValue);
        }
    };

    // Auto-initialize on component mount
    useEffect(() => {
        initializeBoxes(3);
    }, []);

    const colorSummary = getColorSummary();

    return React.createElement('div', { className: 'container' },
        // Title
        React.createElement('h1', { className: 'title' }, 'Ball Box Game'),
        React.createElement('p', { className: 'subtitle' },
        ),
        

        // Controls Section
        React.createElement('div', { className: 'controls-section' },
            // Initial Setup
            React.createElement('div', { className: 'initial-setup' },
                React.createElement('label', { htmlFor: 'initialValue' }, 'Initial Value:'),
                React.createElement('input', {
                    type: 'number',
                    id: 'initialValue',
                    value: initialValue,
                    onChange: handleInitialValueChange,
                    min: 1,
                    max: 20
                }),
                React.createElement('button', {
                    className: 'button',
                    onClick: startGame
                }, 'Initialize Game'),
                React.createElement('button', {
                    className: 'button reset',
                    onClick: resetGame
                }, 'Reset Game')
            ),

            // Game Choices
            gameStarted && React.createElement('div', { className: 'choices-section' },
                React.createElement('button', {
                    className: 'choice-button choice-1',
                    onClick: handleChoice1
                }, 'Choice 1: Double All Balls'),
                React.createElement('button', {
                    className: 'choice-button choice-2',
                    onClick: handleChoice2
                }, 'Choice 2: Move to Last Box'),
                React.createElement('button', {
                    className: 'choice-button choice-3',
                    onClick: handleChoice3
                }, 'Choice 3: Odd to Even Boxes')
            )
        ),

        // Boxes Display
        React.createElement('div', { className: 'boxes-display' },
            React.createElement('h2', { style: { textAlign: 'center', marginBottom: '1rem', color: '#333' } }, 
                'Box Status'
            ),
            React.createElement('div', { className: 'boxes-container' },
                // Box A
                React.createElement('div', { className: 'box box-a' },
                    React.createElement('div', { className: 'box-header' }, 'Box A - Violet'),
                    React.createElement('div', { className: 'ball-count' }, getTotalBalls(boxes.A)),
                    React.createElement('div', { className: 'ball-display' },
                        getTotalBalls(boxes.A) === 0 
                            ? React.createElement('div', { className: 'empty-box' }, 'Empty')
                            : renderBalls(boxes.A.violet, 'violet')
                    ),
                    React.createElement('div', { className: 'ball-info' }, 
                        `Violet: ${boxes.A.violet} | Others: ${boxes.A.orange + boxes.A.green + boxes.A.white}`
                    )
                ),

                // Box B
                React.createElement('div', { className: 'box box-b' },
                    React.createElement('div', { className: 'box-header' }, 'Box B - Orange'),
                    React.createElement('div', { className: 'ball-count' }, getTotalBalls(boxes.B)),
                    React.createElement('div', { className: 'ball-display' },
                        getTotalBalls(boxes.B) === 0 
                            ? React.createElement('div', { className: 'empty-box' }, 'Empty')
                            : [
                                ...renderBalls(boxes.B.violet, 'violet'),
                                ...renderBalls(boxes.B.orange, 'orange'),
                                ...renderBalls(boxes.B.green, 'green'),
                                ...renderBalls(boxes.B.white, 'white')
                            ].slice(0, 50)
                    ),
                    React.createElement('div', { className: 'ball-info' }, 
                        `V:${boxes.B.violet} | O:${boxes.B.orange} | G:${boxes.B.green} | W:${boxes.B.white}`
                    )
                ),

                // Box C
                React.createElement('div', { className: 'box box-c' },
                    React.createElement('div', { className: 'box-header' }, 'Box C - Green'),
                    React.createElement('div', { className: 'ball-count' }, getTotalBalls(boxes.C)),
                    React.createElement('div', { className: 'ball-display' },
                        getTotalBalls(boxes.C) === 0 
                            ? React.createElement('div', { className: 'empty-box' }, 'Empty')
                            : [
                                ...renderBalls(boxes.C.violet, 'violet'),
                                ...renderBalls(boxes.C.orange, 'orange'),
                                ...renderBalls(boxes.C.green, 'green'),
                                ...renderBalls(boxes.C.white, 'white')
                            ].slice(0, 50)
                    ),
                    React.createElement('div', { className: 'ball-info' }, 
                        `V:${boxes.C.violet} | O:${boxes.C.orange} | G:${boxes.C.green} | W:${boxes.C.white}`
                    )
                ),

                // Box D
                React.createElement('div', { className: 'box box-d' },
                    React.createElement('div', { className: 'box-header' }, 'Box D - White'),
                    React.createElement('div', { className: 'ball-count' }, getTotalBalls(boxes.D)),
                    React.createElement('div', { className: 'ball-display' },
                        getTotalBalls(boxes.D) === 0 
                            ? React.createElement('div', { className: 'empty-box' }, 'Empty')
                            : [
                                ...renderBalls(boxes.D.violet, 'violet'),
                                ...renderBalls(boxes.D.orange, 'orange'),
                                ...renderBalls(boxes.D.green, 'green'),
                                ...renderBalls(boxes.D.white, 'white')
                            ].slice(0, 50)
                    ),
                    React.createElement('div', { className: 'ball-info' }, 
                        `V:${boxes.D.violet} | O:${boxes.D.orange} | G:${boxes.D.green} | W:${boxes.D.white}`
                    )
                )
            )
        ),

        // Color Summary
        React.createElement('div', { className: 'summary' },
            React.createElement('h3', null, 'Total Balls by Color'),
            React.createElement('div', { className: 'color-summary' },
                React.createElement('div', { className: 'color-item violet' },
                    React.createElement('div', { className: 'color-name' }, '🟣 Violet'),
                    React.createElement('div', { className: 'count' }, colorSummary.violet)
                ),
                React.createElement('div', { className: 'color-item orange' },
                    React.createElement('div', { className: 'color-name' }, '🟠 Orange'),
                    React.createElement('div', { className: 'count' }, colorSummary.orange)
                ),
                React.createElement('div', { className: 'color-item green' },
                    React.createElement('div', { className: 'color-name' }, '🟢 Green'),
                    React.createElement('div', { className: 'count' }, colorSummary.green)
                ),
                React.createElement('div', { className: 'color-item white' },
                    React.createElement('div', { className: 'color-name' }, '⚪ White'),
                    React.createElement('div', { className: 'count' }, colorSummary.white)
                )
            )
        ),

        // Action Log
        actionLog.length > 0 && React.createElement('div', { className: 'action-log' },
            React.createElement('h3', null, 'Action History'),
            ...actionLog.map(entry => 
                React.createElement('div', {
                    key: entry.id,
                    className: 'log-entry'
                }, `[${entry.timestamp}] ${entry.message}`)
            )
        )
    );
}

// Render the app
document.addEventListener('DOMContentLoaded', function() {
    const root = createRoot(document.getElementById('root'));
    root.render(React.createElement(BallBoxesGame));
});