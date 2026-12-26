package kalfilla.movierecord.agent;

import java.awt.BorderLayout;
import java.awt.Color;
import java.awt.Font;
import java.awt.GridLayout;
import javax.swing.BorderFactory;
import javax.swing.DefaultListModel;
import javax.swing.JButton;
import javax.swing.JCheckBox;
import javax.swing.JLabel;
import javax.swing.JList;
import javax.swing.JPanel;
import javax.swing.JScrollPane;
import javax.swing.JTextArea;

/** Swing + FlatLaf desktop panel sharing AgentCoreService with Javalin. */
public final class AgentMainPanel extends JPanel {
  private static final Color BG = new Color(0x0d, 0x13, 0x1f);
  private static final Color SURFACE = new Color(0x13, 0x1b, 0x29);
  private static final Color ACCENT = new Color(0x00, 0xe5, 0xff);
  private static final Color TEXT = new Color(0xf1, 0xf5, 0xf9);
  private static final Color MUTED = new Color(0x94, 0xa3, 0xb8);

  private final AgentCoreService core;
  private final JLabel statusLabel = new JLabel();
  private final JCheckBox allowMutationsBox = new JCheckBox("allow_mutations (write safety lock)");
  private final DefaultListModel<String> rootsModel = new DefaultListModel<>();
  private final JTextArea logArea = new JTextArea();

  public AgentMainPanel(AgentCoreService core) {
    this.core = core;
    setLayout(new BorderLayout(16, 16));
    setBackground(BG);
    setBorder(BorderFactory.createEmptyBorder(20, 20, 20, 20));

    JPanel header = new JPanel(new GridLayout(2, 1, 0, 4));
    header.setBackground(BG);
    JLabel title = new JLabel("MovieRecord · Local Discovery Agent");
    title.setFont(new Font(Font.SANS_SERIF, Font.BOLD, 22));
    title.setForeground(ACCENT);
    statusLabel.setFont(new Font(Font.MONOSPACED, Font.PLAIN, 12));
    statusLabel.setForeground(MUTED);
    header.add(title);
    header.add(statusLabel);
    add(header, BorderLayout.NORTH);

    JPanel center = new JPanel(new GridLayout(1, 2, 16, 0));
    center.setBackground(BG);

    JPanel leftCard = card("Allowed Roots & Safety");
    allowMutationsBox.setBackground(SURFACE);
    allowMutationsBox.setForeground(TEXT);
    allowMutationsBox.addActionListener(
        e -> {
          core.setAllowMutations(allowMutationsBox.isSelected());
          refresh();
        });
    JList<String> rootsList = new JList<>(rootsModel);
    rootsList.setBackground(BG);
    rootsList.setForeground(TEXT);
    rootsList.setFont(new Font(Font.MONOSPACED, Font.PLAIN, 12));
    leftCard.add(allowMutationsBox, BorderLayout.NORTH);
    leftCard.add(new JScrollPane(rootsList), BorderLayout.CENTER);

    JPanel rightCard = card("Outbound Heartbeat & Job Log");
    logArea.setEditable(false);
    logArea.setBackground(BG);
    logArea.setForeground(TEXT);
    logArea.setFont(new Font(Font.MONOSPACED, Font.PLAIN, 11));
    rightCard.add(new JScrollPane(logArea), BorderLayout.CENTER);

    center.add(leftCard);
    center.add(rightCard);
    add(center, BorderLayout.CENTER);

    JPanel footer = new JPanel(new BorderLayout());
    footer.setBackground(BG);
    JButton heartbeatBtn = new JButton("Send Heartbeat");
    heartbeatBtn.addActionListener(
        e -> {
          core.recordHeartbeat();
          refresh();
        });
    JLabel info = new JLabel("Java 25 · Javalin 6 (127.0.0.1:4820) · Swing + FlatLaf");
    info.setForeground(MUTED);
    info.setFont(new Font(Font.MONOSPACED, Font.PLAIN, 11));
    footer.add(info, BorderLayout.WEST);
    footer.add(heartbeatBtn, BorderLayout.EAST);
    add(footer, BorderLayout.SOUTH);

    refresh();
  }

  private JPanel card(String heading) {
    JPanel p = new JPanel(new BorderLayout(8, 8));
    p.setBackground(SURFACE);
    p.setBorder(
        BorderFactory.createCompoundBorder(
            BorderFactory.createLineBorder(new Color(0x28, 0x34, 0x48)),
            BorderFactory.createEmptyBorder(12, 12, 12, 12)));
    JLabel l = new JLabel(heading);
    l.setForeground(TEXT);
    l.setFont(new Font(Font.SANS_SERIF, Font.BOLD, 14));
    p.add(l, BorderLayout.PAGE_START);
    return p;
  }

  public void refresh() {
    var s = core.status();
    statusLabel.setText(
        s.agentName()
            + " · "
            + s.hostLabel()
            + " · allow_mutations="
            + s.allowMutations()
            + " · heartbeat="
            + s.lastHeartbeat());
    allowMutationsBox.setSelected(s.allowMutations());
    rootsModel.clear();
    s.allowedRoots().forEach(rootsModel::addElement);
    logArea.setText(String.join("\n", s.recentLogs()));
  }
}
